// ============================================================================
// MYBOD Vercel Serverless Entrypoint (/api/*, /admin, /uploads/*)
// Supports Upstash/Vercel KV REST persistence + /tmp fallback
// ============================================================================

const fs = require('fs');
const path = require('path');
const url = require('url');
const crypto = require('crypto');

const ROOT_DIR = path.resolve(__dirname, '..');
const ADMIN_HTML_PATH = path.join(ROOT_DIR, 'server', 'public', 'admin.html');
const TMP_DB_PATH = '/tmp/mybod_db.json';
const TMP_UPLOADS_DIR = '/tmp/mybod_uploads';

const KV_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '';
const KV_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';
const BLOB_TOKEN = process.env.BLOB_READ_WRITE_TOKEN || '';
const AUTH_SECRET = process.env.SESSION_SECRET || KV_TOKEN || BLOB_TOKEN || 'mybod_dev_secret_key';

function signToken(payload) {
  const data = { ...payload, exp: Date.now() + 7 * 24 * 3600 * 1000 };
  const b64 = Buffer.from(JSON.stringify(data)).toString('base64url');
  const sig = crypto.createHmac('sha256', AUTH_SECRET).update(b64).digest('base64url');
  return `${b64}.${sig}`;
}

function verifyToken(req, queryToken) {
  try {
    const hdr = req.headers.authorization || '';
    const raw = hdr.startsWith('Bearer ') ? hdr.slice(7).trim() : String(queryToken || '').trim();
    if (!raw || !raw.includes('.')) return null;
    const [b64, sig] = raw.split('.');
    const expected = crypto.createHmac('sha256', AUTH_SECRET).update(b64).digest('base64url');
    if (sig !== expected) return null;
    const data = JSON.parse(Buffer.from(b64, 'base64url').toString('utf8'));
    if (!data.exp || data.exp < Date.now()) return null;
    return data;
  } catch {
    return null;
  }
}

const DEFAULT_PERMS = {
  dashboard: true,
  workouts: true,
  tutorials: true,
  progress: true,
  nutrition: true,
  couple: true,
  hisher: true,
  inbox: true
};

function getUserPerms(u) {
  return { ...DEFAULT_PERMS, ...((u && u.permissions) || {}) };
}

function sanitizeUserForClient(u, includePin = false) {
  if (!u) return null;
  const copy = {
    ...u,
    profile: { ...(u.profile || {}), avatarUrl: (u.profile && u.profile.avatarUrl) || '' },
    attendanceLogs: u.attendanceLogs || {},
    permissions: getUserPerms(u),
    wipedAt: u.wipedAt || ''
  };
  if (!includePin) delete copy.pin;
  return copy;
}

// ── PURE-NODE WEB PUSH (RFC 8291 aes128gcm + RFC 8292 VAPID ES256) FOR iOS 16.4+ & DESKTOP ──
function ensureVapidKeys(db) {
  if (!db.vapidKeys || !db.vapidKeys.publicKey || !db.vapidKeys.jwk) {
    const ecdh = crypto.createECDH('prime256v1');
    ecdh.generateKeys();
    const pubRaw = ecdh.getPublicKey();
    const privRaw = ecdh.getPrivateKey();
    db.vapidKeys = {
      publicKey: pubRaw.toString('base64url'),
      jwk: {
        kty: 'EC', crv: 'P-256',
        x: pubRaw.subarray(1, 33).toString('base64url'),
        y: pubRaw.subarray(33, 65).toString('base64url'),
        d: privRaw.toString('base64url')
      }
    };
    return { keys: db.vapidKeys, created: true };
  }
  return { keys: db.vapidKeys, created: false };
}

function buildVapidJwt(aud, sub, jwk) {
  const hdr = Buffer.from(JSON.stringify({ typ: 'JWT', alg: 'ES256' })).toString('base64url');
  const exp = Math.floor(Date.now() / 1000) + 12 * 3600;
  const pay = Buffer.from(JSON.stringify({ aud, exp, sub })).toString('base64url');
  const keyObj = crypto.createPrivateKey({ key: jwk, format: 'jwk' });
  const sig = crypto.sign('sha256', Buffer.from(`${hdr}.${pay}`), { key: keyObj, dsaEncoding: 'ieee-p1363' });
  return `${hdr}.${pay}.${sig.toString('base64url')}`;
}

function hkdfSha256(salt, ikm, info, len) {
  const prk = crypto.createHmac('sha256', salt).update(ikm).digest();
  let t = Buffer.alloc(0), out = Buffer.alloc(0), i = 1;
  while (out.length < len) {
    t = crypto.createHmac('sha256', prk).update(Buffer.concat([t, info, Buffer.from([i++])])).digest();
    out = Buffer.concat([out, t]);
  }
  return out.subarray(0, len);
}

function encryptWebPushPayload(sub, payloadStr) {
  const uaPublic = Buffer.from(sub.keys.p256dh, 'base64url');
  const authSecret = Buffer.from(sub.keys.auth, 'base64url');
  const asEcdh = crypto.createECDH('prime256v1');
  asEcdh.generateKeys();
  const asPublic = asEcdh.getPublicKey();
  const shared = asEcdh.computeSecret(uaPublic);
  const infoPrk = Buffer.concat([Buffer.from('WebPush: info\x00'), uaPublic, asPublic]);
  const ikm = hkdfSha256(authSecret, shared, infoPrk, 32);
  const salt = crypto.randomBytes(16);
  const cek = hkdfSha256(salt, ikm, Buffer.from('Content-Encoding: aes128gcm\x00'), 16);
  const nonce = hkdfSha256(salt, ikm, Buffer.from('Content-Encoding: nonce\x00'), 12);
  const plain = Buffer.concat([Buffer.from(payloadStr, 'utf8'), Buffer.from([2])]);
  const cipher = crypto.createCipheriv('aes-128-gcm', cek, nonce);
  const enc = Buffer.concat([cipher.update(plain), cipher.final(), cipher.getAuthTag()]);
  const rs = Buffer.alloc(4);
  rs.writeUInt32BE(4096, 0);
  return Buffer.concat([salt, rs, Buffer.from([asPublic.length]), asPublic, enc]);
}

async function sendWebPushToUser(db, targetUid, title, body) {
  try {
    const subs = (db.pushSubs && db.pushSubs[targetUid]) || [];
    if (!subs.length) return;
    const { keys } = ensureVapidKeys(db);
    const payload = JSON.stringify({ title, body, tag: 'mybod-' + Date.now() });
    const alive = [];
    await Promise.all(subs.map(async (sub) => {
      try {
        const u = new URL(sub.endpoint);
        const jwt = buildVapidJwt(`${u.protocol}//${u.host}`, 'mailto:alerts@mybod.vercel.app', keys.jwk);
        const encBody = encryptWebPushPayload(sub, payload);
        const r = await fetch(sub.endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/octet-stream',
            'Content-Encoding': 'aes128gcm',
            'TTL': '86400',
            'Authorization': `vapid t=${jwt}, k=${keys.publicKey}`
          },
          body: encBody
        });
        if (r.status !== 404 && r.status !== 410) alive.push(sub);
      } catch {
        alive.push(sub);
      }
    }));
    db.pushSubs[targetUid] = alive;
  } catch {}
}

async function saveMediaFile(db, fileName, buf, contentType) {
  if (BLOB_TOKEN) {
    try {
      const resp = await fetch(`https://blob.vercel-storage.com/${encodeURIComponent('mybod/' + fileName)}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${BLOB_TOKEN}`,
          'x-api-version': '7',
          'x-content-type': contentType || 'application/octet-stream',
          'x-add-random-suffix': '0'
        },
        body: buf
      });
      if (resp.ok) {
        const resData = await resp.json();
        if (!db.blobMap) db.blobMap = {};
        db.blobMap[fileName] = resData.url;
        return `/uploads/${fileName}`;
      }
    } catch {}
  }
  const cleanB64 = buf.toString('base64');
  if (KV_URL && KV_TOKEN) {
    await kvSet(`mybod_media:${fileName}`, cleanB64);
  } else {
    if (!fs.existsSync(TMP_UPLOADS_DIR)) fs.mkdirSync(TMP_UPLOADS_DIR, { recursive: true });
    fs.writeFileSync(path.join(TMP_UPLOADS_DIR, fileName), buf);
  }
  return `/uploads/${fileName}`;
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
  '.mov': 'video/quicktime',
  '.webm': 'video/webm',
  '.ogg': 'audio/ogg',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.m4a': 'audio/mp4',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain; charset=utf-8',
  '.doc': 'application/msword',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
};

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

const MW_CDN_BASE = 'https://media.musclewiki.com/media/uploads/videos/branded/';
function normalizeMwVideoUrl(u) {
  if (!u || typeof u !== 'string') return '';
  return u.replace(/^https?:\/\/(?:www\.)?musclewiki\.com\/api-next\/videos\//i, MW_CDN_BASE);
}

const VIDEO_CATALOG = {
  male: {
    'chest-press': {
      default: MW_CDN_BASE + 'male-Smithmachine-bench-press-side.mp4',
      modes: {
        Smith: MW_CDN_BASE + 'male-Smithmachine-bench-press-side.mp4',
        Machine: MW_CDN_BASE + 'male-Smithmachine-bench-press-side.mp4',
        Dumbbell: MW_CDN_BASE + 'male-dumbbell-bench-press-side_rqe1iTe.mp4'
      }
    },
    'shoulder-press': { default: MW_CDN_BASE + 'male-Dumbbells-dumbbell-overhead-press-front.mp4' },
    'lateral-raise': { default: MW_CDN_BASE + 'male-Dumbbells-dumbbell-lateral-raise-front.mp4' },
    'front-raise': { default: MW_CDN_BASE + 'male-Dumbbells-dumbbell-front-raise-side.mp4' },
    'pec-deck': { default: MW_CDN_BASE + 'male-Machine-machine-pec-fly-side.mp4' },
    'triceps-pulldown': { default: MW_CDN_BASE + 'male-Cables-cable-push-down-side.mp4' },
    'lat-pulldown': { default: MW_CDN_BASE + 'male-machine-pulldown-side.mp4' },
    'assisted-pullup': { default: MW_CDN_BASE + 'male-Machine-machine-assisted-pull-up-side.mp4' },
    'cable-row': { default: MW_CDN_BASE + 'male-machine-seated-cable-row-side.mp4' },
    'preacher-curl': { default: MW_CDN_BASE + 'male-Machine-machine-standing-plate-loaded-preacher-curl-side.mp4' },
    'bicep-curls': {
      default: MW_CDN_BASE + 'male-Dumbbells-dumbbell-curl-side.mp4',
      modes: {
        Dumbbell: MW_CDN_BASE + 'male-Dumbbells-dumbbell-curl-side.mp4',
        Barbell: MW_CDN_BASE + 'male-Barbell-ez-bar-curl-side.mp4',
        Reverse: MW_CDN_BASE + 'male-Barbell-ez-bar-reverse-curl-side.mp4'
      }
    },
    'hammer-curls': { default: MW_CDN_BASE + 'male-Dumbbells-dumbbell-hammer-curl-front.mp4' },
    'deadlift': { default: MW_CDN_BASE + 'male-Smithmachine-staggered-deadlift-side.mp4' },
    'smith-squat': {
      default: MW_CDN_BASE + 'male-Smithmachine-squat-side.mp4',
      modes: {
        Smith: MW_CDN_BASE + 'male-Smithmachine-squat-side.mp4',
        Dumbbell: MW_CDN_BASE + 'male-dumbbell-goblet-squat-front.mp4'
      }
    },
    'leg-press': { default: MW_CDN_BASE + 'male-Machine-machine-leg-press-front.mp4' },
    'leg-extension': { default: MW_CDN_BASE + 'male-machine-leg-extension-front.mp4' },
    'hamstring-curl': { default: MW_CDN_BASE + 'male-machine-hamstring-curl-side.mp4' },
    'jumping-jacks': { default: MW_CDN_BASE + 'male-Cardio-cardio-jumping-jacks-front.mp4' },
    'spin-bike': { default: MW_CDN_BASE + 'male-Cardio-stationary-bike-side.mp4' }
  },
  female: {
    'chest-press': {
      default: MW_CDN_BASE + 'female-Smithmachine-bench-press-side.mp4',
      modes: {
        Smith: MW_CDN_BASE + 'female-Smithmachine-bench-press-side.mp4',
        Machine: MW_CDN_BASE + 'female-Smithmachine-bench-press-side.mp4',
        Dumbbell: MW_CDN_BASE + 'female-dumbbell-bench-press-side_5wGWrBA.mp4'
      }
    },
    'shoulder-press': { default: MW_CDN_BASE + 'female-Dumbbells-dumbbell-overhead-press-side.mp4' },
    'lateral-raise': { default: MW_CDN_BASE + 'female-Dumbbells-dumbbell-lateral-raise-front.mp4' },
    'front-raise': { default: MW_CDN_BASE + 'female-Dumbbells-dumbbell-front-raise-side.mp4' },
    'pec-deck': { default: MW_CDN_BASE + 'female-Machine-machine-pec-fly-side.mp4' },
    'triceps-pulldown': { default: MW_CDN_BASE + 'female-Cables-cable-push-down-front.mp4' },
    'lat-pulldown': { default: MW_CDN_BASE + 'female-machine-pulldown-side.mp4' },
    'assisted-pullup': { default: MW_CDN_BASE + 'female-Machine-machine-assisted-pull-up-front.mp4' },
    'cable-row': { default: MW_CDN_BASE + 'female-machine-seated-cable-row-front.mp4' },
    'preacher-curl': { default: MW_CDN_BASE + 'female-Machine-machine-standing-plate-loaded-preacher-curl-side.mp4' },
    'bicep-curls': {
      default: MW_CDN_BASE + 'female-Dumbbells-dumbbell-curl-side.mp4',
      modes: {
        Dumbbell: MW_CDN_BASE + 'female-Dumbbells-dumbbell-curl-side.mp4',
        Barbell: MW_CDN_BASE + 'female-Barbell-ez-bar-curl-side.mp4',
        Reverse: MW_CDN_BASE + 'female-Barbell-ez-bar-reverse-curl-side.mp4'
      }
    },
    'hammer-curls': { default: MW_CDN_BASE + 'female-Dumbbells-dumbbell-hammer-curl-side.mp4' },
    'deadlift': { default: MW_CDN_BASE + 'female-Smithmachine-staggered-deadlift-side.mp4' },
    'smith-squat': {
      default: MW_CDN_BASE + 'female-Smithmachine-squat-side.mp4',
      modes: {
        Smith: MW_CDN_BASE + 'female-Smithmachine-squat-side.mp4',
        Dumbbell: MW_CDN_BASE + 'female-dumbbell-goblet-squat-side.mp4'
      }
    },
    'leg-press': { default: MW_CDN_BASE + 'female-Machine-machine-leg-press-front.mp4' },
    'leg-extension': { default: MW_CDN_BASE + 'female-machine-leg-extension-side.mp4' },
    'hamstring-curl': { default: MW_CDN_BASE + 'female-machine-hamstring-curl-front.mp4' },
    'jumping-jacks': { default: MW_CDN_BASE + 'female-Cardio-cardio-jumping-jacks-front.mp4' },
    'spin-bike': { default: MW_CDN_BASE + 'female-Cardio-stationary-bike-side.mp4' }
  }
};

function applyGenderVideos(routines, gender = 'male') {
  const cat = VIDEO_CATALOG[gender === 'female' ? 'female' : 'male'];
  const femalePhotos = {
    'bicep-curls': 'assets/momo-bicep-curl.jpg',
    'shoulder-press': 'assets/momo-shoulder-press.jpg',
    'lateral-raise': 'assets/momo-side-raise.jpg'
  };
  return (routines || []).map(r => {
    const entry = cat[r.id];
    const next = { ...r };
    if (next.videoUrl) next.videoUrl = normalizeMwVideoUrl(next.videoUrl);
    if (next.modeVideos && typeof next.modeVideos === 'object') {
      const cleaned = {};
      Object.entries(next.modeVideos).forEach(([k, v]) => { cleaned[k] = normalizeMwVideoUrl(v); });
      next.modeVideos = cleaned;
    }
    if (gender === 'female' && femalePhotos[r.id] && (!next.defaultPhoto || next.defaultPhoto.startsWith('assets/model-'))) {
      next.defaultPhoto = femalePhotos[r.id];
    }
    if (r.id === 'bicep-curls' && Array.isArray(next.modes) && !next.modes.includes('Reverse')) {
      next.modes = ['Dumbbell', 'Barbell', 'Reverse', 'Cable', 'Bodyweight'];
    }
    if (entry) {
      const wrongGender = gender === 'female' && next.videoUrl && next.videoUrl.includes('/male-');
      if (!next.videoUrl || next.videoUrl.includes('male-barbell-bench-press-side_KciuhbB') || wrongGender) {
        next.videoUrl = entry.default;
      }
      if (entry.modes) next.modeVideos = { ...(next.modeVideos || {}), ...entry.modes };
    }
    return next;
  });
}

function estimateLogDurationSec(l) {
  if (!l) return 0;
  if (l.exerciseId === 'treadmill' || l.unit === 'km') return Math.max(60, Number(l.reps || 1) * 60);
  if (l.unit === 'sec') return Math.max(30, Number(l.rawWeight || l.reps * 60 || 60));
  const brk = Number(l.breakSec || 90);
  return 45 + Math.min(240, Math.max(30, brk));
}

function estimateLogBurnKcal(l, bodyWeightKg = 70) {
  if (!l) return 0;
  if (l.exerciseId === 'treadmill' || l.unit === 'km') return Math.max(5, Math.round(Number(l.kcal || l.volume || (l.reps || 10) * 8)));
  const bw = Number(bodyWeightKg) > 25 ? Number(bodyWeightKg) : 70;
  if (l.unit === 'sec') {
    const sec = Math.max(30, Number(l.rawWeight || 60));
    const met = l.exerciseId === 'full-stretch' ? 3.0 : 7.2;
    return Math.max(4, Math.round((met * bw * 3.5 / 200) * (sec / 60)));
  }
  const durMin = estimateLogDurationSec(l) / 60;
  const volFactor = Math.min(18, Math.round(Number(l.volume || 0) * 0.01));
  return Math.max(6, Math.round((5.2 * bw * 3.5 / 200) * durMin + volFactor));
}

function computeUserWorkoutAnalytics(u, today) {
  const bw = Number((u.measurements && u.measurements.weight) || 70);
  const wLogs = u.workoutLogs || [];
  const routines = u.routines || [];
  const sched = u.schedule || [];
  const dayIdx = new Date().getDay() === 0 ? 6 : new Date().getDay() - 1;
  const todayPlan = sched[dayIdx] || sched[0] || { tag: 'Push', label: 'Workout', exerciseIds: [] };
  const todayLogs = wLogs.filter(l => l.date === today);

  let totalGymSec = 0, totalKcalBurned = 0;
  let todayGymSec = 0, todayKcalBurned = 0;
  const byDate = {};
  wLogs.forEach(l => {
    const sec = estimateLogDurationSec(l);
    const kc = estimateLogBurnKcal(l, bw);
    totalGymSec += sec;
    totalKcalBurned += kc;
    if (l.date === today) { todayGymSec += sec; todayKcalBurned += kc; }
    if (l.date) {
      if (!byDate[l.date]) byDate[l.date] = { sec: 0, kcal: 0, sets: 0 };
      byDate[l.date].sec += sec;
      byDate[l.date].kcal += kc;
      byDate[l.date].sets += 1;
    }
  });

  const plannedList = (todayPlan.exerciseIds || []).map(id => routines.find(r => r.id === id)).filter(Boolean);
  const seenIds = new Set(plannedList.map(r => r.id));
  todayLogs.forEach(l => {
    const ex = routines.find(r => r.id === l.exerciseId || r.title === l.title);
    if (ex && !seenIds.has(ex.id)) { seenIds.add(ex.id); plannedList.push(ex); }
  });

  let plannedTargetSum = 0, plannedDoneSum = 0;
  const exercisesBreakdown = plannedList.map(r => {
    const logsForEx = todayLogs.filter(l => l.exerciseId === r.id || l.title === r.title);
    const isTimed = Boolean(r.isTimed || r.split === 'warmup' || r.split === 'cardio');
    const targetSets = isTimed ? 1 : Math.max(1, Number(r.targetSets || 3));
    const setsDone = logsForEx.length;
    plannedTargetSum += targetSets;
    plannedDoneSum += Math.min(targetSets, setsDone);
    const pct = Math.min(100, Math.round((setsDone / targetSets) * 100));
    const status = setsDone >= targetSets ? 'done' : (setsDone > 0 ? 'partial' : 'pending');
    const kcalBurned = logsForEx.reduce((s, l) => s + estimateLogBurnKcal(l, bw), 0);
    const minSpent = Math.round(logsForEx.reduce((s, l) => s + estimateLogDurationSec(l), 0) / 60);
    return { id: r.id, title: r.title, defaultPhoto: r.defaultPhoto, targetSets, setsDone, pct, status, kcalBurned, minSpent };
  });

  const completionPct = plannedTargetSum > 0 ? Math.min(100, Math.round((plannedDoneSum / plannedTargetSum) * 100)) : (todayLogs.length ? 100 : 0);
  const doneCount = exercisesBreakdown.filter(x => x.status === 'done').length;

  const recent7Gym = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    const info = byDate[iso] || { sec: 0, kcal: 0, sets: 0 };
    recent7Gym.push({
      date: iso,
      day: d.toLocaleDateString('en-US', { weekday: 'short' }),
      min: Math.round(info.sec / 60),
      kcal: Math.round(info.kcal),
      sets: info.sets
    });
  }

  return {
    todayKcalBurned: Math.round(todayKcalBurned),
    totalKcalBurned: Math.round(totalKcalBurned),
    todayGymMin: Math.round(todayGymSec / 60),
    totalGymMin: Math.round(totalGymSec / 60),
    totalSessions: Object.keys(byDate).length,
    completionPct,
    doneCount,
    totalPlanned: exercisesBreakdown.length,
    todayPlanLabel: todayPlan.label || `${todayPlan.tag || 'Workout'} Day`,
    exercisesBreakdown,
    recent7Gym
  };
}

function computeUserYearWrapped(u, targetYear = new Date().getFullYear()) {
  const yrStr = String(targetYear);
  const bw = Number((u.measurements && u.measurements.weight) || 70);
  const wLogs = (u.workoutLogs || []).filter(l => (l.date || '').startsWith(yrStr));
  const dLogs = u.dailyLogs || {};
  const att = u.attendanceLogs || {};
  const sched = u.schedule || createDefaultSchedule();

  const workoutDates = new Set();
  const legDatesDone = new Set();
  const monthlyGymDays = Array(12).fill(0);
  const dowCounts = Array(7).fill(0);
  let totalKcalBurned = 0, totalGymSec = 0, totalVolumeKg = 0;
  let bicepCurlReps = 0, bicepCurlSets = 0, bicepCurlKg = 0;
  let maxWeightKg = 0, maxWeightEx = '';
  const exSetsCount = {};

  wLogs.forEach(l => {
    const dt = l.date || '';
    if (dt) workoutDates.add(dt);
    totalKcalBurned += estimateLogBurnKcal(l, bw);
    totalGymSec += estimateLogDurationSec(l);
    totalVolumeKg += Number(l.volume || 0);
    const exId = (l.exerciseId || '').toLowerCase();
    const title = l.title || exId;
    exSetsCount[title] = (exSetsCount[title] || 0) + 1;
    const wt = Number(l.weight || 0);
    if (wt > maxWeightKg && l.unit !== 'sec' && l.unit !== 'km') { maxWeightKg = wt; maxWeightEx = title; }
    if (['bicep-curls', 'hammer-curls', 'preacher-curl'].includes(exId) || /curl/i.test(title)) {
      bicepCurlSets += 1;
      bicepCurlReps += Number(l.reps || 0);
      bicepCurlKg += Number(l.volume || 0);
    }
    if (['smith-squat', 'leg-press', 'leg-extension', 'hamstring-curl', 'deadlift'].includes(exId) || /squat|leg|hamstring|calf/i.test(title)) {
      if (dt) legDatesDone.add(dt);
    }
  });

  const presentDates = new Set(workoutDates);
  let absentCount = 0;
  const reasonCounts = {};
  Object.entries(att).forEach(([dt, entry]) => {
    if (!dt.startsWith(yrStr) || !entry) return;
    if (entry.status === 'present') presentDates.add(dt);
    else if (entry.status === 'absent') {
      absentCount++;
      const r = entry.reason || 'Others';
      reasonCounts[r] = (reasonCounts[r] || 0) + 1;
    }
  });

  presentDates.forEach(dt => {
    const mIdx = parseInt(dt.slice(5, 7), 10) - 1;
    if (mIdx >= 0 && mIdx < 12) monthlyGymDays[mIdx]++;
    const dObj = new Date(dt + 'T00:00:00');
    if (!isNaN(dObj)) dowCounts[(dObj.getDay() + 6) % 7]++;
  });

  // Compute longest streak in the year
  const sortedPresent = [...presentDates].sort();
  let longestStreak = sortedPresent.length ? 1 : 0, curStreak = sortedPresent.length ? 1 : 0;
  for (let i = 1; i < sortedPresent.length; i++) {
    const prev = new Date(sortedPresent[i - 1] + 'T00:00:00');
    const cur = new Date(sortedPresent[i] + 'T00:00:00');
    const diff = Math.round((cur - prev) / 86400000);
    if (diff <= 2) { curStreak++; if (curStreak > longestStreak) longestStreak = curStreak; }
    else curStreak = 1;
  }

  // Leg days skipped (scheduled Legs days since earliest recorded log/attendance up to today in targetYear)
  const legWeekdays = new Set();
  sched.forEach((s, i) => { if ((s.tag || '').toLowerCase() === 'legs') legWeekdays.add(i); });
  if (!legWeekdays.size) legWeekdays.add(2);
  const allDatesYear = [...presentDates, ...Object.keys(dLogs).filter(d => d.startsWith(yrStr)), ...Object.keys(att).filter(d => d.startsWith(yrStr))].sort();
  let legDaysScheduled = 0, legDaysSkipped = 0;
  if (allDatesYear.length) {
    const startDt = new Date(allDatesYear[0] + 'T00:00:00');
    const endIso = Number(targetYear) < new Date().getFullYear() ? `${yrStr}-12-31` : todayISO();
    const endDt = new Date(endIso + 'T00:00:00');
    for (let d = new Date(startDt); d <= endDt; d.setDate(d.getDate() + 1)) {
      const dow = (d.getDay() + 6) % 7;
      if (legWeekdays.has(dow)) {
        legDaysScheduled++;
        const iso = d.toISOString().slice(0, 10);
        const attEntry = att[iso];
        if (!legDatesDone.has(iso) && !(attEntry && attEntry.status === 'present')) legDaysSkipped++;
      }
    }
  }

  let totalWaterMl = 0, totalSteps = 0, totalFoodKcal = 0, totalSleepSum = 0, sleepDays = 0;
  Object.entries(dLogs).forEach(([dt, dl]) => {
    if (!dt.startsWith(yrStr) || !dl) return;
    totalWaterMl += Number(dl.waterMl || 0);
    totalSteps += Number(dl.steps || 0);
    totalFoodKcal += Number(dl.calories || 0);
    if (Number(dl.sleepHrs || 0) > 0) { totalSleepSum += Number(dl.sleepHrs); sleepDays++; }
  });

  const topExercise = Object.entries(exSetsCount).sort((a, b) => b[1] - a[1])[0] || ['None yet', 0];
  const topAbsenceReason = Object.entries(reasonCounts).sort((a, b) => b[1] - a[1])[0] || null;
  const dowNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const bestDowIdx = dowCounts.reduce((best, val, idx, arr) => val > arr[best] ? idx : best, 0);

  return {
    year: Number(targetYear),
    gymDaysTotal: presentDates.size,
    absentCount,
    topAbsenceReason: topAbsenceReason ? `${topAbsenceReason[0]} (${topAbsenceReason[1]}x)` : 'None',
    totalSets: wLogs.length,
    totalGymMin: Math.round(totalGymSec / 60),
    totalKcalBurned: Math.round(totalKcalBurned),
    totalFoodKcal: Math.round(totalFoodKcal),
    totalWaterLiters: +(totalWaterMl / 1000).toFixed(1),
    totalSteps,
    stepsKm: +(totalSteps * 0.00076).toFixed(1),
    bicepCurlReps,
    bicepCurlSets,
    bicepCurlKg: Math.round(bicepCurlKg),
    legDaysScheduled,
    legDaysCompleted: legDatesDone.size,
    legDaysSkipped,
    totalVolumeKg: Math.round(totalVolumeKg),
    maxWeightKg,
    maxWeightEx: maxWeightEx || '—',
    favoriteExercise: topExercise[0],
    favoriteExerciseSets: topExercise[1],
    avgSleepHrs: sleepDays ? +(totalSleepSum / sleepDays).toFixed(1) : 0,
    longestStreak,
    favoriteDay: presentDates.size ? dowNames[bestDowIdx] : '—',
    monthlyGymDays
  };
}

function createDefaultRoutines(gender = 'male') {
  const isFemale = gender === 'female';
  return applyGenderVideos([
    {
      id: 'chest-press', split: 'push', badge: 'Push • Compound', duration: '35:00 min',
      title: 'Smith Machine Bench Press', defaultPhoto: 'assets/model-smith-press.png',
      mode: 'Smith', modes: ['Smith', 'Dumbbell', 'Machine', 'Bodyweight'],
      modeWeights: isFemale ? { Smith: 10, Dumbbell: 5, Machine: 10 } : { Smith: 20, Dumbbell: 10, Machine: 20 },
      weight: isFemale ? 10 : 20, workingMax: isFemale ? 10 : 20,
      targetSets: 4, targetReps: 10, tillFailure: false,
      bwEquivalent: 'Decline / Weighted Push-ups',
      videoUrl: 'https://musclewiki.com/api-next/videos/male-barbell-bench-press-side_KciuhbB.mp4'
    },
    {
      id: 'shoulder-press', split: 'push', badge: 'Push • Delts', duration: '25:00 min',
      title: 'Shoulder Press', defaultPhoto: 'assets/model-shoulder-press.jpg',
      mode: 'Dumbbell', modes: ['Machine', 'Dumbbell', 'Barbell', 'Bodyweight'],
      modeWeights: isFemale ? { Dumbbell: 5, Machine: 5, Barbell: 10 } : { Dumbbell: 10, Machine: 7.5, Barbell: 15 },
      weight: isFemale ? 5 : 10, workingMax: isFemale ? 5 : 10,
      targetSets: 4, targetReps: 10, tillFailure: false,
      bwEquivalent: 'Pike / Handstand Push-ups', videoUrl: ''
    },
    {
      id: 'lateral-raise', split: 'push', badge: 'Push • Side Delts', duration: '18:00 min',
      title: 'Lateral Side Raises', defaultPhoto: 'assets/model-lateral-raise.jpg',
      mode: 'Dumbbell', modes: ['Dumbbell', 'Cable', 'Machine', 'Bodyweight'],
      weight: isFemale ? 3 : 5, workingMax: isFemale ? 3 : 5,
      targetSets: 4, targetReps: 12, tillFailure: true,
      bwEquivalent: 'Side Plank Raises / Wall Push-Outs', videoUrl: ''
    },
    {
      id: 'front-raise', split: 'push', badge: 'Push • Front Delts', duration: '18:00 min',
      title: 'Front Raises', defaultPhoto: 'assets/model-front-raise.jpg',
      mode: 'Dumbbell', modes: ['Dumbbell', 'Cable', 'Barbell', 'Bodyweight'],
      weight: isFemale ? 3 : 5, workingMax: isFemale ? 3 : 5,
      targetSets: 3, targetReps: 12, tillFailure: false,
      bwEquivalent: 'Pseudo-Planche Lean / Pike Hold', videoUrl: ''
    },
    {
      id: 'pec-deck', split: 'push', badge: 'Push • Isolation', duration: '20:00 min',
      title: 'Pec Deck Fly Machine', defaultPhoto: 'assets/model-pec-deck.jpg',
      mode: 'Pec Deck Machine', modes: ['Pec Deck Machine', 'Cable', 'Dumbbell', 'Bodyweight'],
      weight: isFemale ? 18 : 36, workingMax: isFemale ? 18 : 36,
      targetSets: 3, targetReps: 12, tillFailure: true,
      bwEquivalent: 'Wide Push-Ups / Chest Squeeze', videoUrl: ''
    },
    {
      id: 'triceps-pulldown', split: 'push', badge: 'Push • Triceps', duration: '18:00 min',
      title: 'Triceps Pulldown', defaultPhoto: 'assets/model-triceps-pulldown.jpg',
      mode: 'Cable', modes: ['Cable', 'Dumbbell', 'Bodyweight'],
      weight: isFemale ? 12.5 : 25, workingMax: isFemale ? 12.5 : 25,
      targetSets: 4, targetReps: 12, tillFailure: true,
      bwEquivalent: 'Diamond Push-Ups / Bench Dips', videoUrl: ''
    },
    {
      id: 'lat-pulldown', split: 'pull', badge: 'Pull • Width', duration: '25:00 min',
      title: 'Lat Pulldown', defaultPhoto: 'assets/model-lat-pulldown.jpg',
      mode: 'Cable Machine', modes: ['Cable Machine', 'Machine', 'Dumbbell', 'Bodyweight'],
      weight: isFemale ? 20 : 36, workingMax: isFemale ? 20 : 36,
      targetSets: 4, targetReps: 12, tillFailure: false,
      bwEquivalent: 'Wide-Grip Pull-ups', videoUrl: ''
    },
    {
      id: 'assisted-pullup', split: 'pull', badge: 'Pull • Back', duration: '20:00 min',
      title: 'Assisted Pull-Up', defaultPhoto: 'assets/model-assisted-pullup.jpg',
      mode: 'Assisted', modes: ['Assisted', 'Machine', 'Bodyweight'],
      weight: isFemale ? 45 : 35, workingMax: isFemale ? 45 : 35,
      targetSets: 4, targetReps: 12, tillFailure: false,
      bwEquivalent: 'Unassisted Pull-ups / Negatives', videoUrl: ''
    },
    {
      id: 'cable-row', split: 'pull', badge: 'Pull • Thickness', duration: '25:00 min',
      title: 'Cable Row', defaultPhoto: 'assets/model-cable-row.jpg',
      mode: 'Cable', modes: ['Cable', 'Machine', 'Dumbbell', 'Barbell', 'Bodyweight'],
      weight: isFemale ? 15 : 25, workingMax: isFemale ? 15 : 25,
      targetSets: 4, targetReps: 12, tillFailure: false,
      bwEquivalent: 'Inverted Australian Rows', videoUrl: ''
    },
    {
      id: 'preacher-curl', split: 'pull', badge: 'Pull • Biceps', duration: '20:00 min',
      title: 'Preacher Curl', defaultPhoto: 'assets/model-preacher-curl.jpg',
      mode: 'Machine', modes: ['Machine', 'Barbell', 'Dumbbell', 'Bodyweight'],
      weight: isFemale ? 7.5 : 15, workingMax: isFemale ? 7.5 : 15,
      targetSets: 3, targetReps: 12, tillFailure: true,
      bwEquivalent: 'Underhand Chin-ups', videoUrl: ''
    },
    {
      id: 'bicep-curls', split: 'pull', badge: 'Pull • Biceps', duration: '20:00 min',
      title: 'Bicep Curls', defaultPhoto: 'assets/model-bicep-curls.jpg',
      modePhotos: { Dumbbell: 'assets/model-bicep-curls.jpg', Barbell: 'assets/model-barbell-bicep-curls.jpg' },
      mode: 'Dumbbell', modes: ['Dumbbell', 'Barbell', 'Cable', 'Bodyweight'],
      weight: isFemale ? 4 : 7.5, workingMax: isFemale ? 4 : 7.5,
      targetSets: 4, targetReps: 12, tillFailure: true,
      bwEquivalent: 'Underhand Chin-ups', videoUrl: ''
    },
    {
      id: 'hammer-curls', split: 'pull', badge: 'Pull • Brachialis', duration: '20:00 min',
      title: 'Hammer Curls', defaultPhoto: 'assets/model-hammer-curls.jpg',
      mode: 'Dumbbell', modes: ['Dumbbell', 'Cable', 'Bodyweight'],
      weight: isFemale ? 4 : 7.5, workingMax: isFemale ? 4 : 7.5,
      targetSets: 4, targetReps: 12, tillFailure: true,
      bwEquivalent: 'Neutral-Grip Pull-Ups', videoUrl: ''
    },
    {
      id: 'deadlift', split: 'pull', badge: 'Pull • Posterior', duration: '30:00 min',
      title: 'Deadlift', defaultPhoto: 'assets/model-deadlift.png',
      mode: 'Barbell', modes: ['Barbell', 'Smith', 'Dumbbell', 'Bodyweight'],
      weight: isFemale ? 20 : 40, workingMax: isFemale ? 20 : 40,
      targetSets: 4, targetReps: 8, tillFailure: false,
      bwEquivalent: 'Single-Leg RDL / Hip Hinge', videoUrl: ''
    },
    {
      id: 'smith-squat', split: 'legs', badge: 'Legs • Compound', duration: '35:00 min',
      title: 'Smith Squat', defaultPhoto: 'assets/model-smith-squat.jpg',
      mode: 'Smith', modes: ['Smith', 'Barbell', 'Dumbbell', 'Bodyweight'],
      weight: isFemale ? 5 : 10, workingMax: isFemale ? 5 : 10,
      targetSets: 4, targetReps: 10, tillFailure: false,
      bwEquivalent: 'Bulgarian Split / Pistol Squats', videoUrl: ''
    },
    {
      id: 'leg-press', split: 'legs', badge: 'Legs • Mass', duration: '30:00 min',
      title: 'Leg Press', defaultPhoto: 'assets/model-leg-press.jpg',
      mode: 'Machine', modes: ['Machine', 'Smith', 'Bodyweight'],
      weight: isFemale ? 20 : 30, workingMax: isFemale ? 20 : 30,
      targetSets: 4, targetReps: 12, tillFailure: false,
      bwEquivalent: 'Jump Squats / Single-Leg Squat', videoUrl: ''
    },
    {
      id: 'leg-extension', split: 'legs', badge: 'Legs • Quads', duration: '18:00 min',
      title: 'Leg Extension', defaultPhoto: 'assets/model-leg-extension.jpg',
      mode: 'Machine', modes: ['Machine', 'Bodyweight'],
      weight: isFemale ? 18 : 31, workingMax: isFemale ? 18 : 31,
      targetSets: 3, targetReps: 12, tillFailure: true,
      bwEquivalent: 'Sissy Squats / Reverse Nordic', videoUrl: ''
    },
    {
      id: 'hamstring-curl', split: 'legs', badge: 'Legs • Hamstrings', duration: '18:00 min',
      title: 'Hamstring Curl', defaultPhoto: 'assets/model-hamstring-curl.jpg',
      mode: 'Machine', modes: ['Machine', 'Dumbbell', 'Bodyweight'],
      weight: isFemale ? 18 : 31, workingMax: isFemale ? 18 : 31,
      targetSets: 3, targetReps: 12, tillFailure: true,
      bwEquivalent: 'Nordic Hamstring Curls / Glute Bridge', videoUrl: ''
    },
    {
      id: 'jumping-jacks', split: 'warmup', isTimed: true, defaultSeconds: 90,
      badge: 'Warm-Up • Timed', duration: '01:30 min', title: 'Jumping Jacks',
      defaultPhoto: 'assets/model-jumping-jacks.jpg', mode: 'Bodyweight', modes: ['Bodyweight'],
      weight: 0, targetSets: 1, targetReps: 90, tillFailure: false,
      bwEquivalent: 'High Knees / Shadow Boxing', videoUrl: ''
    },
    {
      id: 'dynamic-warmup', split: 'warmup', isTimed: true, defaultSeconds: 300,
      badge: 'Warm-Up • Timed', duration: '05:00 min', title: 'Dynamic Warm-Up',
      defaultPhoto: 'assets/dynamic-warmup.jpg', mode: 'Bodyweight', modes: ['Bodyweight'],
      weight: 0, targetSets: 1, targetReps: 300, tillFailure: false,
      bwEquivalent: 'Arm Circles, Leg Swings & Hip Openers', videoUrl: ''
    },
    {
      id: 'full-stretch', split: 'warmup', isTimed: true, defaultSeconds: 240,
      badge: 'Stretch • Recovery', duration: '04:00 min', title: 'Full Body Stretch',
      defaultPhoto: 'assets/model-full-stretch.jpg', mode: 'Bodyweight', modes: ['Bodyweight'],
      weight: 0, targetSets: 1, targetReps: 240, tillFailure: false,
      bwEquivalent: 'Hamstring, Chest & Lat Static Stretch', videoUrl: ''
    },
    {
      id: 'treadmill', split: 'cardio', isTimed: true, defaultSeconds: 600,
      badge: 'Cardio • Incline 6 • Spd 6', duration: '10:00 min', title: 'Treadmill',
      defaultPhoto: 'assets/model-treadmill.png', mode: 'Machine', modes: ['Machine', 'Bodyweight'],
      weight: 6, targetSets: 1, targetReps: 10, tillFailure: false,
      bwEquivalent: 'Outdoor Brisk Walk / Jog', videoUrl: ''
    },
    {
      id: 'spin-bike', split: 'cardio', isTimed: true, defaultSeconds: 1500,
      badge: 'Cardio • Endurance', duration: '25:00 min', title: 'Spin Bike',
      defaultPhoto: 'assets/model-treadmill.png', mode: 'Machine', modes: ['Machine', 'Bodyweight'],
      weight: 10, targetSets: 1, targetReps: 25, tillFailure: false,
      bwEquivalent: 'High-Knees / Mountain Climbers', videoUrl: ''
    }
  ], gender);
}

function createDefaultSchedule() {
  return [
    { day: 'MON', tag: 'Push', label: 'Push A • Chest, Shoulders & Triceps', exerciseIds: ['jumping-jacks', 'chest-press', 'pec-deck', 'shoulder-press', 'lateral-raise', 'triceps-pulldown'] },
    { day: 'TUE', tag: 'Pull', label: 'Pull A • Back & Biceps', exerciseIds: ['dynamic-warmup', 'lat-pulldown', 'assisted-pullup', 'cable-row', 'preacher-curl', 'bicep-curls'] },
    { day: 'WED', tag: 'Legs', label: 'Legs • Quads & Hamstrings', exerciseIds: ['jumping-jacks', 'smith-squat', 'leg-press', 'leg-extension', 'hamstring-curl', 'full-stretch'] },
    { day: 'THU', tag: 'Cardio', label: 'Cardio & Conditioning', exerciseIds: ['dynamic-warmup', 'treadmill', 'spin-bike', 'full-stretch'] },
    { day: 'FRI', tag: 'Push', label: 'Push B • Press, Front/Side Delts & Triceps', exerciseIds: ['jumping-jacks', 'chest-press', 'shoulder-press', 'lateral-raise', 'front-raise', 'triceps-pulldown'] },
    { day: 'SAT', tag: 'Pull', label: 'Pull B • Deadlift, Back & Arms', exerciseIds: ['dynamic-warmup', 'deadlift', 'lat-pulldown', 'cable-row', 'hammer-curls', 'bicep-curls'] },
    { day: 'SUN', tag: 'Rest', label: 'Rest & Recovery Day', exerciseIds: ['full-stretch'] }
  ];
}

function createSeedDB() {
  return {
    appConfig: { appName: 'MYBOD', tagline: 'Personal Athlete Management System', defaultSleepTargetHrs: 8, enableCvRepLock: true },
    messages: [],
    users: {
      lian: {
        id: 'lian', pin: '1234', gender: 'male', role: 'athlete', updatedAt: new Date().toISOString(),
        profile: { name: 'Lian', avatarUrl: '', age: 26, phase: 'Bulking', experience: 'Intermediate', goalWeightKg: 78, dailyCalorieTarget: 2900, dailyWaterTargetMl: 3200, sleepTargetHrs: 8, planWeek: 1, measureUnit: 'cm' },
        measurements: { weight: 72.0, height: 175, chest: 100, shoulders: 118, arms: 36.5, forearms: 29, waist: 78, thighs: 56, calves: 37 },
        measurementHistory: [{ date: todayISO(), weight: 72.0 }],
        routines: createDefaultRoutines('male'),
        schedule: createDefaultSchedule(),
        dailyLogs: {},
        workoutLogs: []
      },
      momo: {
        id: 'momo', pin: '1234', gender: 'female', role: 'athlete', updatedAt: new Date().toISOString(),
        profile: { name: 'Momo', avatarUrl: '', age: 24, phase: 'Body Recomp', experience: 'Beginner', goalWeightKg: 56, dailyCalorieTarget: 1950, dailyWaterTargetMl: 2500, sleepTargetHrs: 8, planWeek: 1, measureUnit: 'cm' },
        measurements: { weight: 58.0, height: 162, chest: 86, shoulders: 96, arms: 27.5, forearms: 22, waist: 68, thighs: 52, calves: 33 },
        measurementHistory: [{ date: todayISO(), weight: 58.0 }],
        routines: createDefaultRoutines('female'),
        schedule: createDefaultSchedule(),
        dailyLogs: {},
        workoutLogs: []
      }
    }
  };
}

async function kvGet(key) {
  if (!KV_URL || !KV_TOKEN) return null;
  const res = await fetch(`${KV_URL}/get/${encodeURIComponent(key)}`, {
    headers: { Authorization: `Bearer ${KV_TOKEN}` }
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data.result ?? null;
}

async function kvSet(key, val) {
  if (!KV_URL || !KV_TOKEN) return false;
  const payload = typeof val === 'string' ? val : JSON.stringify(val);
  await fetch(`${KV_URL}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${KV_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(['SET', key, payload])
  });
  return true;
}

function normalizeDB(raw) {
  let db = raw;
  while (typeof db === 'string') {
    db = JSON.parse(db);
  }
  if (!db || typeof db !== 'object' || !db.users) {
    return createSeedDB();
  }
  if (!Array.isArray(db.messages)) db.messages = [];
  if (db.users) {
    Object.values(db.users).forEach(u => {
      if (Array.isArray(u.routines)) u.routines = applyGenderVideos(u.routines, u.gender);
    });
  }
  return db;
}

async function readDB() {
  if (KV_URL && KV_TOKEN) {
    const raw = await kvGet('mybod_db_v1');
    if (raw) {
      try {
        return normalizeDB(raw);
      } catch {
        const seed = createSeedDB();
        await kvSet('mybod_db_v1', JSON.stringify(seed));
        return seed;
      }
    }
    const seed = createSeedDB();
    await kvSet('mybod_db_v1', JSON.stringify(seed));
    return seed;
  }
  if (!fs.existsSync(TMP_DB_PATH)) {
    const seed = createSeedDB();
    fs.writeFileSync(TMP_DB_PATH, JSON.stringify(seed));
    return seed;
  }
  return normalizeDB(fs.readFileSync(TMP_DB_PATH, 'utf8'));
}

async function writeDB(db) {
  if (KV_URL && KV_TOKEN) {
    await kvSet('mybod_db_v1', JSON.stringify(db));
    return;
  }
  fs.writeFileSync(TMP_DB_PATH, JSON.stringify(db));
}

function sendJSON(res, code, data) {
  res.writeHead(code, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  });
  res.end(JSON.stringify(data));
}

function parseBody(req) {
  if (req.body && typeof req.body === 'object') return Promise.resolve(req.body);
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => { body += chunk; if (body.length > 50e6) reject(new Error('Too large')); });
    req.on('end', () => {
      try { resolve(body ? JSON.parse(body) : {}); } catch (e) { reject(e); }
    });
  });
}

module.exports = async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization'
    });
    return res.end();
  }

  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const auth = verifyToken(req, parsedUrl.query.token);

  try {
    if (pathname === '/api/health') {
      return sendJSON(res, 200, {
        ok: true,
        kvConfigured: Boolean(KV_URL && KV_TOKEN),
        blobConfigured: Boolean(BLOB_TOKEN),
        time: new Date().toISOString()
      });
    }

    if (pathname === '/api/version') {
      return sendJSON(res, 200, {
        version: '3.1.0',
        apkUrl: 'https://github.com/MevrickNeal/MYBOD/releases/download/latest/mybod-release.apk',
        webUrl: 'https://mybod.vercel.app/mobile/',
        notes: 'Instant in-app update without APK reinstall, custom incoming message sounds, and customizable Today\'s Sets dashboard widget'
      });
    }

    if (pathname === '/api/auth/login' && req.method === 'POST') {
      const db = await readDB();
      const body = await parseBody(req);
      const idOrName = String(body.identity || '').trim().toLowerCase();
      const pin = String(body.pin || body.password || '').trim();
      if (idOrName === 'adminlian') {
        if (pin !== 'admin123') return sendJSON(res, 401, { error: 'Wrong admin password. Please try again.' });
        const token = signToken({ userId: 'adminlian', isAdmin: true });
        return sendJSON(res, 200, { token, isAdmin: true, role: 'admin', appConfig: db.appConfig });
      }
      const user = Object.values(db.users).find(
        u => u.id.toLowerCase() === idOrName || u.profile.name.toLowerCase() === idOrName
      );
      if (!user) return sendJSON(res, 404, { error: 'User identity not found' });
      if (user.pin && pin !== user.pin) return sendJSON(res, 401, { error: 'Wrong password. Please try again.' });
      const token = signToken({ userId: user.id, isAdmin: false });
      return sendJSON(res, 200, { token, isAdmin: false, user: sanitizeUserForClient(user), appConfig: db.appConfig });
    }

    // All routes below require authenticated session token
    if (!auth) {
      return sendJSON(res, 401, { error: 'Authentication required' });
    }

    if (pathname === '/api/config' && req.method === 'GET') {
      const db = await readDB();
      return sendJSON(res, 200, db.appConfig);
    }

    if (pathname === '/api/config' && req.method === 'PUT') {
      if (!auth.isAdmin) return sendJSON(res, 403, { error: 'Admin only' });
      const db = await readDB();
      const body = await parseBody(req);
      db.appConfig = { ...db.appConfig, ...body };
      await writeDB(db);
      return sendJSON(res, 200, db.appConfig);
    }

    if (pathname === '/api/overview' && req.method === 'GET') {
      const db = await readDB();
      const today = todayISO();
      const targetUsers = auth.isAdmin
        ? Object.values(db.users)
        : Object.values(db.users).filter(u => u.id === auth.userId);
      const peers = Object.values(db.users).map(u => ({
        id: u.id, name: u.profile.name, gender: u.gender, avatarUrl: u.profile.avatarUrl || ''
      }));
      const users = targetUsers.map(u => {
        const dlogs = u.dailyLogs || {};
        const todayLog = dlogs[today] || {};
        const recent7 = [];
        for (let i = 6; i >= 0; i--) {
          const d = new Date();
          d.setDate(d.getDate() - i);
          const iso = d.toISOString().slice(0, 10);
          const dl = dlogs[iso] || {};
          recent7.push({
            date: iso,
            day: d.toLocaleDateString('en-US', { weekday: 'short' }),
            sleepHrs: Number(dl.sleepHrs || 0),
            calories: Number(dl.calories || 0),
            proteinG: Number(dl.proteinG || 0),
            waterMl: Number(dl.waterMl || 0),
            cheatMeals: Number(dl.cheatMeals || 0),
            badHabits: Number(dl.badHabits || 0)
          });
        }
        const loggedSleep = recent7.filter(x => x.sleepHrs > 0);
        const avgSleep = loggedSleep.length
          ? +(loggedSleep.reduce((a, b) => a + b.sleepHrs, 0) / loggedSleep.length).toFixed(1)
          : 0;
        const wLogs = u.workoutLogs || [];
        const todaySets = wLogs.filter(l => l.date === today).length;
        const activeDays = new Set(wLogs.map(l => l.date)).size;
        return {
          id: u.id,
          name: u.profile.name,
          avatarUrl: u.profile.avatarUrl || '',
          gender: u.gender,
          age: u.profile.age,
          phase: u.profile.phase,
          planWeek: u.profile.planWeek || 1,
          weight: u.measurements.weight,
          goalWeightKg: u.profile.goalWeightKg,
          height: u.measurements.height,
          dailyCalorieTarget: u.profile.dailyCalorieTarget,
          dailyWaterTargetMl: u.profile.dailyWaterTargetMl,
          sleepTargetHrs: u.profile.sleepTargetHrs || 8,
          todayLog: {
            sleepHrs: Number(todayLog.sleepHrs || 0),
            calories: Number(todayLog.calories || 0),
            proteinG: Number(todayLog.proteinG || 0),
            waterMl: Number(todayLog.waterMl || 0),
            cheatMeals: Number(todayLog.cheatMeals || 0),
            badHabits: Number(todayLog.badHabits || 0),
            steps: Number(todayLog.steps || 0)
          },
          avgSleep7d: avgSleep,
          recent7,
          totalSets: wLogs.length,
          todaySets,
          activeDays,
          workoutAnalytics: computeUserWorkoutAnalytics(u, today),
          yearWrapped: computeUserYearWrapped(u, new Date().getFullYear()),
          attendanceLogs: u.attendanceLogs || {},
          dailyLogs: dlogs,
          workoutLogs: wLogs,
          permissions: getUserPerms(u),
          wipedAt: u.wipedAt || '',
          schedule: u.schedule || [],
          routines: u.routines || [],
          updatedAt: u.updatedAt
        };
      });
      return sendJSON(res, 200, { users, peers, appConfig: db.appConfig });
    }

    if (pathname === '/api/couple-plan' && req.method === 'POST') {
      const db = await readDB();
      if (!auth.isAdmin && getUserPerms(db.users[auth.userId]).couple === false) {
        return sendJSON(res, 403, { error: 'Plan Maker disabled by Admin' });
      }
      const body = await parseBody(req);
      const day = String(body.day || 'SAT').toUpperCase();
      const tag = String(body.tag || 'Push');
      const label = String(body.label || 'Couple Session').trim();
      const exerciseIds = Array.isArray(body.exerciseIds) ? body.exerciseIds : [];
      ['lian', 'momo'].forEach(uid => {
        const u = db.users[uid];
        if (!u || !Array.isArray(u.schedule)) return;
        const idx = u.schedule.findIndex(s => s.day === day);
        if (idx >= 0) {
          u.schedule[idx] = { day, tag, label, exerciseIds };
          u.updatedAt = new Date().toISOString();
        }
      });
      await writeDB(db);
      return sendJSON(res, 200, { ok: true });
    }

    if (pathname === '/api/upload' && req.method === 'POST') {
      const db = await readDB();
      const body = await parseBody(req);
      if (!body.mediaBase64) return sendJSON(res, 400, { error: 'mediaBase64 required' });
      const cleanB64 = String(body.mediaBase64).replace(/^data:[^;]+;base64,/, '');
      const safeName = String(body.mediaName || 'custom.jpg').replace(/[^a-zA-Z0-9._-]/g, '_');
      const fileName = `${Date.now()}_${safeName}`;
      const ext = path.extname(fileName).toLowerCase();
      const urlOut = await saveMediaFile(db, fileName, Buffer.from(cleanB64, 'base64'), MIME[ext] || 'application/octet-stream');
      await writeDB(db);
      return sendJSON(res, 201, { url: urlOut });
    }

    if (pathname === '/api/users' && req.method === 'GET') {
      if (!auth.isAdmin) return sendJSON(res, 403, { error: 'Admin only' });
      const db = await readDB();
      const today = todayISO();
      const list = Object.values(db.users).map(u => {
        const dlog = (u.dailyLogs && u.dailyLogs[today]) || {};
        return {
          id: u.id, name: u.profile.name, gender: u.gender, phase: u.profile.phase,
          age: u.profile.age, weight: u.measurements.weight, goalWeightKg: u.profile.goalWeightKg,
          planWeek: u.profile.planWeek || 1, routinesCount: (u.routines || []).length,
          totalSets: (u.workoutLogs || []).length, todaySleepHrs: dlog.sleepHrs || 0,
          todayCalories: dlog.calories || 0, updatedAt: u.updatedAt
        };
      });
      return sendJSON(res, 200, { users: list, appConfig: db.appConfig });
    }

    if (pathname === '/api/users' && req.method === 'POST') {
      if (!auth.isAdmin) return sendJSON(res, 403, { error: 'Admin only' });
      const db = await readDB();
      const body = await parseBody(req);
      const name = String(body.name || '').trim();
      if (!name) return sendJSON(res, 400, { error: 'User name is required' });
      const id = (body.id || name.toLowerCase().replace(/[^a-z0-9]+/g, '-')).replace(/^-|-$/g, '');
      if (db.users[id]) return sendJSON(res, 409, { error: 'User already exists' });
      const gender = body.gender === 'female' ? 'female' : 'male';
      const weight = Number(body.weight) || (gender === 'female' ? 58 : 72);
      const height = Number(body.height) || (gender === 'female' ? 162 : 175);
      db.users[id] = {
        id, pin: String(body.pin || '1234'), gender, role: 'athlete', updatedAt: new Date().toISOString(),
        profile: {
          name, avatarUrl: '', age: Number(body.age) || 25, phase: body.phase || 'Body Recomp', experience: body.experience || 'Beginner',
          goalWeightKg: Number(body.goalWeightKg) || weight,
          dailyCalorieTarget: Number(body.dailyCalorieTarget) || (gender === 'female' ? 1950 : 2800),
          dailyWaterTargetMl: Number(body.dailyWaterTargetMl) || (gender === 'female' ? 2500 : 3200),
          sleepTargetHrs: Number(body.sleepTargetHrs) || 8, planWeek: 1, measureUnit: 'cm'
        },
        measurements: {
          weight, height,
          chest: Number(body.chest) || (gender === 'female' ? 86 : 100),
          shoulders: Number(body.shoulders) || (gender === 'female' ? 96 : 118),
          arms: Number(body.arms) || (gender === 'female' ? 27.5 : 36.5),
          forearms: Number(body.forearms) || (gender === 'female' ? 22 : 29),
          waist: Number(body.waist) || (gender === 'female' ? 68 : 78),
          thighs: Number(body.thighs) || (gender === 'female' ? 52 : 56),
          calves: Number(body.calves) || (gender === 'female' ? 33 : 37)
        },
        measurementHistory: [{ date: todayISO(), weight }],
        routines: Array.isArray(body.routines) ? body.routines : createDefaultRoutines(gender),
        schedule: Array.isArray(body.schedule) ? body.schedule : createDefaultSchedule(),
        dailyLogs: {}, workoutLogs: []
      };
      await writeDB(db);
      return sendJSON(res, 201, { user: db.users[id] });
    }

    if (pathname.startsWith('/api/messages') && !auth.isAdmin) {
      const pdb = await readDB();
      if (getUserPerms(pdb.users[auth.userId]).inbox === false) {
        return sendJSON(res, 403, { error: 'Messages disabled by Admin' });
      }
    }

    if (pathname === '/api/messages' && req.method === 'GET') {
      const db = await readDB();
      const userId = (parsedUrl.query.userId || '').toLowerCase();
      const peerId = (parsedUrl.query.peerId || '').toLowerCase();
      if (!auth.isAdmin && userId !== auth.userId) {
        return sendJSON(res, 403, { error: 'Forbidden' });
      }
      const q = (parsedUrl.query.q || '').trim().toLowerCase();
      const markRead = parsedUrl.query.markRead === '1';

      let changed = false;
      const allMsgs = db.messages || [];
      if (userId) {
        allMsgs.forEach(m => {
          if (m.receiverId === userId) {
            if (markRead && (!peerId || m.senderId === peerId) && m.status !== 'read') {
              m.status = 'read';
              changed = true;
            } else if (!markRead && (!m.status || m.status === 'sent')) {
              m.status = 'delivered';
              changed = true;
            }
          }
        });
        if (changed) await writeDB(db);
      }

      const unreadByPeer = {};
      let unreadChats = 0;
      let unreadNotifications = 0;
      if (userId) {
        allMsgs.forEach(m => {
          if (m.receiverId === userId && m.status !== 'read') {
            if (m.category === 'notification') unreadNotifications++;
            else {
              unreadChats++;
              unreadByPeer[m.senderId] = (unreadByPeer[m.senderId] || 0) + 1;
            }
          }
        });
      }

      let list = allMsgs;
      if (userId && peerId) {
        list = list.filter(m =>
          (m.senderId === userId && m.receiverId === peerId) ||
          (m.senderId === peerId && m.receiverId === userId)
        );
      } else if (userId) {
        list = list.filter(m => m.senderId === userId || m.receiverId === userId);
      }
      if (q) {
        list = list.filter(m =>
          (m.text || '').toLowerCase().includes(q) ||
          (m.mediaName || '').toLowerCase().includes(q)
        );
      }
      return sendJSON(res, 200, {
        messages: list,
        unreadByPeer,
        unreadChats,
        unreadNotifications,
        kvConfigured: Boolean(KV_URL && KV_TOKEN)
      });
    }

    if (pathname === '/api/messages' && req.method === 'POST') {
      const db = await readDB();
      const body = await parseBody(req);
      const senderId = String(body.senderId || '').trim().toLowerCase();
      const receiverId = String(body.receiverId || '').trim().toLowerCase();
      if (!auth.isAdmin && senderId !== auth.userId) {
        return sendJSON(res, 403, { error: 'Forbidden' });
      }
      const text = String(body.text || '').trim();
      if (!senderId || !receiverId) return sendJSON(res, 400, { error: 'senderId and receiverId are required' });

      let mediaUrl = '';
      const mediaType = body.mediaType || '';
      const mediaName = String(body.mediaName || '').trim();
      const mediaSize = String(body.mediaSize || '').trim();
      if (body.mediaBase64) {
        const cleanB64 = String(body.mediaBase64).replace(/^data:[^;]+;base64,/, '');
        const fallbackName = mediaType === 'video' ? 'clip.mp4' : (mediaType === 'voice' ? 'voice.webm' : (mediaType === 'file' ? 'document.pdf' : 'photo.jpg'));
        const safeName = (mediaName || fallbackName).replace(/[^a-zA-Z0-9._-]/g, '_');
        const fileName = `${Date.now()}_${safeName}`;
        const ext = path.extname(fileName).toLowerCase();
        const ctype = body.encrypted ? 'application/octet-stream' : (MIME[ext] || 'application/octet-stream');
        mediaUrl = await saveMediaFile(db, fileName, Buffer.from(cleanB64, 'base64'), ctype);
      }
      const msg = {
        id: 'msg_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        senderId,
        receiverId,
        category: body.category || 'chat',
        encrypted: Boolean(body.encrypted),
        text,
        mediaType,
        mediaUrl,
        mediaName,
        mediaSize,
        voiceDuration: body.voiceDuration || '',
        replyTo: body.replyTo || null,
        reactions: {},
        edited: false,
        status: 'sent',
        createdAt: new Date().toISOString()
      };
      if (!Array.isArray(db.messages)) db.messages = [];
      db.messages.push(msg);
      const senderName = (db.users[senderId] && db.users[senderId].profile.name) || senderId;
      const pushBody = msg.encrypted
        ? `Sent an encrypted ${mediaType || 'message'}`
        : (text || `Sent ${mediaType || 'an attachment'}`);
      await sendWebPushToUser(db, receiverId, `💬 ${senderName}`, pushBody);
      await writeDB(db);
      return sendJSON(res, 201, { message: msg, kvConfigured: Boolean(KV_URL && KV_TOKEN) });
    }

    const msgActionMatch = pathname.match(/^\/api\/messages\/([a-z0-9_-]+)$/i);
    if (msgActionMatch) {
      const msgId = msgActionMatch[1];
      const db = await readDB();
      const msg = (db.messages || []).find(m => m.id === msgId);
      if (!msg) return sendJSON(res, 404, { error: 'Message not found' });
      if (!auth.isAdmin && msg.senderId !== auth.userId && msg.receiverId !== auth.userId) {
        return sendJSON(res, 403, { error: 'Forbidden' });
      }

      if (req.method === 'PUT') {
        const body = await parseBody(req);
        if (body.text !== undefined) {
          if (!auth.isAdmin && msg.senderId !== auth.userId) {
            return sendJSON(res, 403, { error: 'Only sender can edit message' });
          }
          msg.text = String(body.text).trim();
          if (body.encrypted !== undefined) msg.encrypted = Boolean(body.encrypted);
          msg.edited = true;
        }
        if (body.emoji && body.userId) {
          const uid = auth.isAdmin ? String(body.userId).toLowerCase() : auth.userId;
          if (!msg.reactions) msg.reactions = {};
          const list = msg.reactions[body.emoji] || [];
          const idx = list.indexOf(uid);
          if (idx >= 0) list.splice(idx, 1);
          else list.push(uid);
          if (list.length === 0) delete msg.reactions[body.emoji];
          else msg.reactions[body.emoji] = list;
        }
        await writeDB(db);
        return sendJSON(res, 200, { message: msg });
      }

      if (req.method === 'DELETE') {
        if (!auth.isAdmin && msg.senderId !== auth.userId) {
          return sendJSON(res, 403, { error: 'Only sender can delete message' });
        }
        db.messages = (db.messages || []).filter(m => m.id !== msgId);
        await writeDB(db);
        return sendJSON(res, 200, { ok: true });
      }
    }

    if (pathname.startsWith('/uploads/')) {
      const fname = path.basename(pathname);
      const ext = path.extname(fname).toLowerCase();
      const db = await readDB();
      if (db.blobMap && db.blobMap[fname] && BLOB_TOKEN) {
        const bRes = await fetch(db.blobMap[fname], { headers: { Authorization: `Bearer ${BLOB_TOKEN}` } });
        if (bRes.ok) {
          const ab = await bRes.arrayBuffer();
          res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Access-Control-Allow-Origin': '*' });
          return res.end(Buffer.from(ab));
        }
      }
      if (KV_URL && KV_TOKEN) {
        const b64 = await kvGet(`mybod_media:${fname}`);
        if (b64) {
          res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Access-Control-Allow-Origin': '*' });
          return res.end(Buffer.from(b64, 'base64'));
        }
      }
      const fpath = path.join(TMP_UPLOADS_DIR, fname);
      if (fs.existsSync(fpath)) {
        res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Access-Control-Allow-Origin': '*' });
        return res.end(fs.readFileSync(fpath));
      }
    }

    // ── HIS-HER (DATE PLANNER, GIFTS, PRIVATE VAULT, HYDRATION/MEAL CARE & CYCLE TRACKER) ──
    function ensureHisHer(db) {
      if (!db.hisHer) db.hisHer = {};
      if (!Array.isArray(db.hisHer.dates)) db.hisHer.dates = [];
      if (!db.hisHer.privateNotes) db.hisHer.privateNotes = {};
      if (!db.hisHer.meals) db.hisHer.meals = {};
      if (!db.hisHer.cycle) {
        db.hisHer.cycle = {
          lastPeriodStart: todayISO(),
          cycleLength: 28,
          periodLength: 5,
          currentMood: 'Calm',
          moodHistory: []
        };
      }
      return db.hisHer;
    }

    if (pathname.startsWith('/api/his-her') && !auth.isAdmin) {
      const hdb = await readDB();
      if (getUserPerms(hdb.users[auth.userId]).hisher === false) {
        return sendJSON(res, 403, { error: 'His-Her disabled by Admin' });
      }
    }

    if (pathname === '/api/his-her' && req.method === 'GET') {
      const db = await readDB();
      const hh = ensureHisHer(db);
      const today = todayISO();
      const uid = auth.isAdmin ? (parsedUrl.query.userId || 'lian').toLowerCase() : auth.userId;
      const partnerId = uid === 'momo' ? 'lian' : 'momo';
      const partner = db.users[partnerId] || null;
      const partnerToday = (partner && partner.dailyLogs && partner.dailyLogs[today]) || {};
      const visibleDates = hh.dates.map(d => {
        if (d.type === 'surprise' && !d.revealed && d.creatorId !== uid && !auth.isAdmin) {
          return {
            id: d.id,
            creatorId: d.creatorId,
            partnerId: d.partnerId,
            type: 'surprise',
            revealed: false,
            title: 'Surprise Date Planned 🎁',
            dateStr: d.dateStr,
            timeStr: d.timeStr,
            attireOrBring: d.attireOrBring || '',
            status: d.status || 'proposed',
            createdAt: d.createdAt
          };
        }
        return d;
      });
      return sendJSON(res, 200, {
        dates: visibleDates,
        privateNotes: (hh.privateNotes && hh.privateNotes[uid]) || [],
        cycle: hh.cycle,
        myMeals: (hh.meals[uid] && hh.meals[uid][today]) || { lunch: false, dinner: false },
        partnerStatus: partner ? {
          id: partner.id,
          name: partner.profile.name,
          gender: partner.gender,
          avatarUrl: partner.profile.avatarUrl || '',
          waterMl: Number(partnerToday.waterMl || 0),
          dailyWaterTargetMl: Number(partner.profile.dailyWaterTargetMl || 2500),
          calories: Number(partnerToday.calories || 0),
          meals: (hh.meals[partnerId] && hh.meals[partnerId][today]) || { lunch: false, dinner: false }
        } : null
      });
    }

    if (pathname === '/api/his-her/dates' && req.method === 'POST') {
      const db = await readDB();
      const hh = ensureHisHer(db);
      const body = await parseBody(req);
      const creatorId = auth.isAdmin ? String(body.creatorId || 'lian').toLowerCase() : auth.userId;
      const partnerId = creatorId === 'momo' ? 'lian' : 'momo';
      const isSurprise = body.type === 'surprise';
      const item = {
        id: 'date_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        creatorId,
        partnerId,
        type: isSurprise ? 'surprise' : 'planned',
        revealed: !isSurprise,
        title: String(body.title || (isSurprise ? 'Surprise Date' : 'Date Plan')).trim(),
        dateStr: String(body.dateStr || todayISO()),
        timeStr: String(body.timeStr || '19:00'),
        place: String(body.place || '').trim(),
        plans: String(body.plans || '').trim(),
        food: String(body.food || '').trim(),
        attireOrBring: String(body.attireOrBring || '').trim(),
        notes: String(body.notes || '').trim(),
        gifts: Array.isArray(body.gifts) ? body.gifts : [],
        status: 'proposed',
        createdAt: new Date().toISOString()
      };
      hh.dates.unshift(item);

      // Auto-push date proposal notification to partner
      const creatorName = (db.users[creatorId] && db.users[creatorId].profile.name) || creatorId;
      const notifText = isSurprise
        ? `🎁 ${creatorName} planned a Surprise Date for you on ${item.dateStr} at ${item.timeStr}!`
          + (item.attireOrBring ? ` What to bring/wear: ${item.attireOrBring}` : '')
        : `💌 Date Proposal from ${creatorName}: "${item.title}" (${item.dateStr} ${item.timeStr})`
          + (item.place ? ` • Place: ${item.place}` : '')
          + (item.food ? ` • Food: ${item.food}` : '')
          + (item.plans ? ` • Plan: ${item.plans}` : '')
          + (item.attireOrBring ? ` • Bring: ${item.attireOrBring}` : '');
      if (!Array.isArray(db.messages)) db.messages = [];
      db.messages.push({
        id: 'msg_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        senderId: creatorId,
        receiverId: partnerId,
        category: 'notification',
        encrypted: false,
        text: notifText,
        mediaType: '', mediaUrl: '', mediaName: '', mediaSize: '', voiceDuration: '',
        replyTo: null, reactions: {}, edited: false, status: 'sent',
        createdAt: new Date().toISOString()
      });
      await sendWebPushToUser(db, partnerId, isSurprise ? '🎁 Surprise Date!' : '💌 Date Proposal', notifText);
      await writeDB(db);
      return sendJSON(res, 201, { date: item });
    }

    const hhDateMatch = pathname.match(/^\/api\/his-her\/dates\/([a-z0-9_-]+)$/i);
    if (hhDateMatch) {
      const db = await readDB();
      const hh = ensureHisHer(db);
      const item = hh.dates.find(d => d.id === hhDateMatch[1]);
      if (!item) return sendJSON(res, 404, { error: 'Date plan not found' });
      if (req.method === 'PUT') {
        const body = await parseBody(req);
        if (body.revealed !== undefined && (auth.isAdmin || auth.userId === item.creatorId)) {
          item.revealed = Boolean(body.revealed);
        }
        if (body.gifts !== undefined && (auth.isAdmin || auth.userId === item.creatorId)) {
          item.gifts = body.gifts;
        }
        if (body.status) {
          item.status = body.status;
          const actorName = (db.users[auth.userId] && db.users[auth.userId].profile.name) || auth.userId;
          const targetId = auth.userId === item.creatorId ? item.partnerId : item.creatorId;
          if (!Array.isArray(db.messages)) db.messages = [];
          db.messages.push({
            id: 'msg_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
            senderId: auth.userId, receiverId: targetId, category: 'notification',
            encrypted: false,
            text: `💕 ${actorName} marked date "${item.title}" as ${item.status}!`,
            mediaType: '', mediaUrl: '', mediaName: '', mediaSize: '', voiceDuration: '',
            replyTo: null, reactions: {}, edited: false, status: 'sent', createdAt: new Date().toISOString()
          });
        }
        await writeDB(db);
        return sendJSON(res, 200, { date: item });
      }
      if (req.method === 'DELETE') {
        if (!auth.isAdmin && item.creatorId !== auth.userId) return sendJSON(res, 403, { error: 'Forbidden' });
        hh.dates = hh.dates.filter(d => d.id !== item.id);
        await writeDB(db);
        return sendJSON(res, 200, { ok: true });
      }
    }

    if (pathname === '/api/his-her/private' && req.method === 'POST') {
      const db = await readDB();
      const hh = ensureHisHer(db);
      const body = await parseBody(req);
      const uid = auth.userId;
      if (!Array.isArray(hh.privateNotes[uid])) hh.privateNotes[uid] = [];
      let imageUrl = '';
      if (body.mediaBase64) {
        const cleanB64 = String(body.mediaBase64).replace(/^data:[^;]+;base64,/, '');
        const safeName = String(body.mediaName || 'private.jpg').replace(/[^a-zA-Z0-9._-]/g, '_');
        const fname = `${Date.now()}_priv_${safeName}`;
        const ext = path.extname(fname).toLowerCase();
        imageUrl = await saveMediaFile(db, fname, Buffer.from(cleanB64, 'base64'), MIME[ext] || 'image/jpeg');
      }
      const entry = {
        id: 'priv_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        dateStr: String(body.dateStr || todayISO()),
        title: String(body.title || 'Private Note').trim(),
        note: String(body.note || '').trim(),
        imageUrl,
        createdAt: new Date().toISOString()
      };
      hh.privateNotes[uid].unshift(entry);
      await writeDB(db);
      return sendJSON(res, 201, { entry });
    }

    const hhPrivMatch = pathname.match(/^\/api\/his-her\/private\/([a-z0-9_-]+)$/i);
    if (hhPrivMatch && req.method === 'DELETE') {
      const db = await readDB();
      const hh = ensureHisHer(db);
      const uid = auth.userId;
      hh.privateNotes[uid] = (hh.privateNotes[uid] || []).filter(p => p.id !== hhPrivMatch[1]);
      await writeDB(db);
      return sendJSON(res, 200, { ok: true });
    }

    if (pathname === '/api/his-her/cycle' && req.method === 'PUT') {
      const db = await readDB();
      const hh = ensureHisHer(db);
      const caller = db.users[auth.userId];
      if (!auth.isAdmin && (!caller || caller.gender !== 'female')) {
        return sendJSON(res, 403, { error: 'Cycle tracker is updated by Momo or Admin' });
      }
      const body = await parseBody(req);
      if (body.lastPeriodStart) hh.cycle.lastPeriodStart = String(body.lastPeriodStart);
      if (body.cycleLength) hh.cycle.cycleLength = Math.max(20, Math.min(45, Number(body.cycleLength)));
      if (body.periodLength) hh.cycle.periodLength = Math.max(2, Math.min(10, Number(body.periodLength)));
      if (body.currentMood) hh.cycle.currentMood = String(body.currentMood);
      if (body.logEntry) {
        const entry = {
          date: String(body.logEntry.date || todayISO()),
          mood: String(body.logEntry.mood || hh.cycle.currentMood || 'Calm'),
          flow: String(body.logEntry.flow || 'None'),
          pain: Number(body.logEntry.pain || 0),
          note: String(body.logEntry.note || '').trim()
        };
        if (!Array.isArray(hh.cycle.moodHistory)) hh.cycle.moodHistory = [];
        hh.cycle.moodHistory = [entry, ...hh.cycle.moodHistory.filter(x => x.date !== entry.date)].slice(0, 60);
        hh.cycle.currentMood = entry.mood;
      }
      await writeDB(db);
      return sendJSON(res, 200, { cycle: hh.cycle });
    }

    if (pathname === '/api/his-her/meals' && req.method === 'POST') {
      const db = await readDB();
      const hh = ensureHisHer(db);
      const body = await parseBody(req);
      const uid = auth.userId;
      const today = todayISO();
      if (!hh.meals[uid]) hh.meals[uid] = {};
      if (!hh.meals[uid][today]) hh.meals[uid][today] = { lunch: false, dinner: false };
      if (body.lunch !== undefined) hh.meals[uid][today].lunch = Boolean(body.lunch);
      if (body.dinner !== undefined) hh.meals[uid][today].dinner = Boolean(body.dinner);
      await writeDB(db);
      return sendJSON(res, 200, { myMeals: hh.meals[uid][today] });
    }

    if (pathname === '/api/his-her/remind' && req.method === 'POST') {
      const db = await readDB();
      const body = await parseBody(req);
      const senderId = auth.isAdmin ? String(body.senderId || 'lian').toLowerCase() : auth.userId;
      const targetId = String(body.targetId || (senderId === 'momo' ? 'lian' : 'momo')).toLowerCase();
      const kind = body.kind || 'water';
      const senderName = (db.users[senderId] && db.users[senderId].profile.name) || senderId;
      const presets = {
        water: `💧 ${senderName} reminds you: Drink a glass of water right now!`,
        lunch: `🥗 ${senderName} reminds you: Have you eaten lunch yet?`,
        dinner: `🍽️ ${senderName} reminds you: Time for dinner — fuel up!`
      };
      const text = String(body.customText || presets[kind] || presets.water).trim();
      if (!Array.isArray(db.messages)) db.messages = [];
      const msg = {
        id: 'msg_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        senderId, receiverId: targetId, category: 'notification', encrypted: false,
        text, mediaType: '', mediaUrl: '', mediaName: '', mediaSize: '', voiceDuration: '',
        replyTo: null, reactions: {}, edited: false, status: 'sent', createdAt: new Date().toISOString()
      };
      db.messages.push(msg);
      await sendWebPushToUser(db, targetId, 'MYBOD • Care Reminder', text);
      await writeDB(db);
      return sendJSON(res, 201, { message: msg });
    }

    if (pathname === '/api/push/vapid' && req.method === 'GET') {
      const db = await readDB();
      const { keys, created } = ensureVapidKeys(db);
      if (created) await writeDB(db);
      return sendJSON(res, 200, { publicKey: keys.publicKey });
    }

    if (pathname === '/api/push/subscribe' && req.method === 'POST') {
      const db = await readDB();
      const body = await parseBody(req);
      const sub = body.subscription;
      if (!sub || !sub.endpoint || !sub.keys) return sendJSON(res, 400, { error: 'Invalid PushSubscription' });
      const uid = auth.isAdmin ? String(body.userId || 'lian').toLowerCase() : auth.userId;
      if (!db.pushSubs) db.pushSubs = {};
      const list = db.pushSubs[uid] || [];
      const filtered = list.filter(x => x.endpoint !== sub.endpoint);
      filtered.push(sub);
      db.pushSubs[uid] = filtered.slice(-6);
      await writeDB(db);
      return sendJSON(res, 200, { ok: true, count: db.pushSubs[uid].length });
    }

    const userMatch = pathname.match(/^\/api\/users\/([a-z0-9-]+)(\/sync|\/wipe)?$/i);
    if (userMatch) {
      const userId = userMatch[1].toLowerCase();
      const action = (userMatch[2] || '').toLowerCase();
      const isSync = action === '/sync';
      const isWipe = action === '/wipe';
      if (!auth.isAdmin && auth.userId !== userId) {
        return sendJSON(res, 403, { error: 'Forbidden' });
      }
      const db = await readDB();
      const user = db.users[userId];
      if (!user) return sendJSON(res, 404, { error: 'User not found' });

      if (req.method === 'POST' && isWipe) {
        if (!auth.isAdmin) return sendJSON(res, 403, { error: 'Admin only can wipe user data' });
        user.workoutLogs = [];
        user.dailyLogs = {};
        user.attendanceLogs = {};
        user.measurementHistory = [{ date: todayISO(), weight: user.measurements.weight }];
        user.wipedAt = new Date().toISOString();
        user.updatedAt = new Date().toISOString();
        await writeDB(db);
        return sendJSON(res, 200, { ok: true, wipedAt: user.wipedAt });
      }

      if (req.method === 'GET' && !isSync) return sendJSON(res, 200, { user: sanitizeUserForClient(user, auth.isAdmin), appConfig: db.appConfig });
      if (req.method === 'PUT' && !isSync) {
        const body = await parseBody(req);
        if (body.pin !== undefined && auth.isAdmin) user.pin = String(body.pin);
        if (body.gender !== undefined && auth.isAdmin) user.gender = body.gender;
        if (body.permissions !== undefined && auth.isAdmin) {
          user.permissions = { ...getUserPerms(user), ...body.permissions };
        }
        if (body.profile) user.profile = { ...user.profile, ...body.profile };
        if (body.measurements) user.measurements = { ...user.measurements, ...body.measurements };
        if (body.attendanceLogs) user.attendanceLogs = { ...(user.attendanceLogs || {}), ...body.attendanceLogs };
        if (Array.isArray(body.routines)) user.routines = body.routines;
        if (Array.isArray(body.schedule)) user.schedule = body.schedule;
        user.updatedAt = new Date().toISOString();
        await writeDB(db);
        return sendJSON(res, 200, { user: sanitizeUserForClient(user, auth.isAdmin) });
      }
      if (req.method === 'DELETE' && !isSync) {
        if (!auth.isAdmin) return sendJSON(res, 403, { error: 'Admin only' });
        delete db.users[userId];
        await writeDB(db);
        return sendJSON(res, 200, { ok: true });
      }
      if (req.method === 'POST' && isSync) {
        const body = await parseBody(req);
        if (body.profile) user.profile = { ...user.profile, ...body.profile };
        if (body.measurements) user.measurements = { ...user.measurements, ...body.measurements };
        if (body.dailyLogs) user.dailyLogs = { ...user.dailyLogs, ...body.dailyLogs };
        if (body.attendanceLogs) user.attendanceLogs = { ...(user.attendanceLogs || {}), ...body.attendanceLogs };
        if (Array.isArray(body.workoutLogs)) user.workoutLogs = body.workoutLogs;
        if (Array.isArray(body.measurementHistory)) user.measurementHistory = body.measurementHistory;
        if (Array.isArray(body.routines)) user.routines = body.routines;
        user.updatedAt = new Date().toISOString();
        await writeDB(db);
        return sendJSON(res, 200, { ok: true, user: sanitizeUserForClient(user, auth.isAdmin) });
      }
    }

    return sendJSON(res, 404, { error: 'Not Found' });
  } catch (err) {
    return sendJSON(res, 500, { error: err.message });
  }
};
