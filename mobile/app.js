// ============================================================================
// PERSONAL ATHLETE (MYBOD) — Unified Kettler Studio + CV Rep Lock (Beta)
// ============================================================================

const STORAGE_KEY_PREFIX = 'mybod_athlete_v3';

function getMobStorageKey(uidOverride) {
  const uid = (uidOverride || localStorage.getItem('mybod_user_id') || '').trim().toLowerCase();
  return uid ? `${STORAGE_KEY_PREFIX}_${uid}` : `${STORAGE_KEY_PREFIX}_guest`;
}

function getMobProfileAvatarUrl() {
  const uid = (localStorage.getItem('mybod_user_id') || '').trim().toLowerCase();
  const av = state && state.profile && state.profile.avatarUrl ? state.profile.avatarUrl : '';
  if (av) return mobAuthMediaUrl(av);
  return uid === 'momo' ? '/assets/momo-card.jpg' : '/assets/Lian%20in%20Black%20Tank%20Top.png';
}

const DEFAULT_IMGS = [
  'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=900&q=80'
];

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function createInitialState() {
  return {
    onboarding: { completed: false, step: 0 },
    profile: {
      name: 'Athlete',
      age: 26,
      phase: 'Bulking',
      experience: 'Intermediate',
      goalWeightKg: 78,
      calibrationVersion: 2,
      lowProteinMode: true,
      dailyCalorieTarget: 2900,
      dailyWaterTargetMl: 3200,
      weeklyCheatLimit: 2,
      badHabitName: 'Late Night Sugar',
      injuries: 'None',
      measureUnit: 'cm',
      planWeek: 1,
      sleepTargetHrs: 8,
      equipment: ['Dumbbell', 'Barbell', 'Smith', 'Machine', 'Bodyweight']
    },
    videoUrls: {},
    attendanceLogs: {},
    measurements: {
      weight: 72.0, height: 175, chest: 100, shoulders: 118,
      arms: 36.5, forearms: 29, waist: 78, thighs: 56, calves: 37
    },
    measurementHistory: [],
    photos: [],
    cardImages: {}, // Map: exerciseId -> dataUrl (configured in Settings)
    routines: [
      {
        id: 'chest-press',
        split: 'push',
        badge: 'Push • Compound',
        duration: '35:00 min',
        title: 'Smith Machine Bench Press',
        defaultPhoto: 'assets/model-smith-press.png',
        mode: 'Smith',
        modes: ['Smith', 'Dumbbell', 'Machine', 'Bodyweight'],
        modeWeights: { Smith: 20, Dumbbell: 10, Machine: 20 },
        weight: 20,
        workingMax: 20,
        targetSets: 4,
        targetReps: 10,
        tillFailure: false,
        bwEquivalent: 'Decline / Weighted Push-ups'
      },
      {
        id: 'shoulder-press',
        split: 'push',
        badge: 'Push • Delts',
        duration: '25:00 min',
        title: 'Shoulder Press',
        defaultPhoto: 'assets/model-shoulder-press.jpg',
        mode: 'Dumbbell',
        modes: ['Machine', 'Dumbbell', 'Barbell', 'Bodyweight'],
        modeWeights: { Dumbbell: 10, Machine: 7.5, Barbell: 15 },
        weight: 10,
        workingMax: 10,
        targetSets: 4,
        targetReps: 10,
        tillFailure: false,
        bwEquivalent: 'Pike / Handstand Push-ups'
      },
      {
        id: 'lateral-raise',
        split: 'push',
        badge: 'Push • Side Delts',
        duration: '18:00 min',
        title: 'Lateral Side Raises',
        defaultPhoto: 'assets/model-lateral-raise.jpg',
        mode: 'Dumbbell',
        modes: ['Dumbbell', 'Cable', 'Machine', 'Bodyweight'],
        weight: 5,
        workingMax: 5,
        targetSets: 4,
        targetReps: 12,
        tillFailure: true,
        bwEquivalent: 'Side Plank Raises / Wall Push-Outs'
      },
      {
        id: 'front-raise',
        split: 'push',
        badge: 'Push • Front Delts',
        duration: '18:00 min',
        title: 'Front Raises',
        defaultPhoto: 'assets/model-front-raise.jpg',
        mode: 'Dumbbell',
        modes: ['Dumbbell', 'Cable', 'Barbell', 'Bodyweight'],
        weight: 5,
        workingMax: 5,
        targetSets: 3,
        targetReps: 12,
        tillFailure: false,
        bwEquivalent: 'Pseudo-Planche Lean / Pike Hold'
      },
      {
        id: 'pec-deck',
        split: 'push',
        badge: 'Push • Chest Fly',
        duration: '20:00 min',
        title: 'Pec Deck Fly Machine',
        defaultPhoto: 'assets/model-pec-deck.jpg',
        mode: 'Pec Deck Machine',
        modes: ['Pec Deck Machine', 'Cable', 'Dumbbell', 'Bodyweight'],
        weight: 36,
        workingMax: 36,
        targetSets: 4,
        targetReps: 12,
        tillFailure: true,
        bwEquivalent: 'Wide-Grip / Floor Chest Fly Push-Ups'
      },
      {
        id: 'triceps-pulldown',
        split: 'push',
        badge: 'Push • Triceps',
        duration: '20:00 min',
        title: 'Triceps Pulldown',
        defaultPhoto: 'assets/model-triceps-pulldown.jpg',
        mode: 'Cable',
        modes: ['Cable', 'Dumbbell', 'Bodyweight'],
        weight: 25,
        targetSets: 4,
        targetReps: 12,
        tillFailure: true,
        bwEquivalent: 'Diamond Push-Ups / Bench Dips'
      },
      {
        id: 'lat-pulldown',
        split: 'pull',
        badge: 'Pull • Width',
        duration: '25:00 min',
        title: 'Lat Pulldown',
        defaultPhoto: 'assets/model-lat-pulldown.jpg',
        mode: 'Cable Machine',
        modes: ['Cable Machine', 'Machine', 'Dumbbell', 'Bodyweight'],
        weight: 36,
        workingMax: 36,
        targetSets: 4,
        targetReps: 12,
        tillFailure: false,
        bwEquivalent: 'Wide-Grip Pull-ups'
      },
      {
        id: 'assisted-pullup',
        split: 'pull',
        badge: 'Pull • Back',
        duration: '20:00 min',
        title: 'Assisted Pull-Up',
        defaultPhoto: 'assets/model-assisted-pullup.jpg',
        mode: 'Assisted',
        modes: ['Assisted', 'Machine', 'Bodyweight'],
        weight: 35,
        workingMax: 35,
        targetSets: 4,
        targetReps: 12,
        tillFailure: false,
        bwEquivalent: 'Unassisted Pull-ups / Negatives'
      },
      {
        id: 'cable-row',
        split: 'pull',
        badge: 'Pull • Thickness',
        duration: '25:00 min',
        title: 'Cable Row',
        defaultPhoto: 'assets/model-cable-row.jpg',
        mode: 'Cable',
        modes: ['Cable', 'Machine', 'Dumbbell', 'Barbell', 'Bodyweight'],
        weight: 25,
        workingMax: 25,
        targetSets: 4,
        targetReps: 12,
        tillFailure: false,
        bwEquivalent: 'Inverted Australian Rows'
      },
      {
        id: 'preacher-curl',
        split: 'pull',
        badge: 'Pull • Biceps',
        duration: '20:00 min',
        title: 'Preacher Curl',
        defaultPhoto: 'assets/model-preacher-curl.jpg',
        mode: 'Machine',
        modes: ['Machine', 'Barbell', 'Dumbbell', 'Bodyweight'],
        weight: 15,
        workingMax: 15,
        targetSets: 3,
        targetReps: 12,
        tillFailure: true,
        bwEquivalent: 'Underhand Chin-ups'
      },
      {
        id: 'bicep-curls',
        split: 'pull',
        badge: 'Pull • Biceps',
        duration: '20:00 min',
        title: 'Bicep Curls',
        defaultPhoto: 'assets/model-bicep-curls.jpg',
        modePhotos: {
          Dumbbell: 'assets/model-bicep-curls.jpg',
          Barbell: 'assets/model-barbell-bicep-curls.jpg'
        },
        mode: 'Dumbbell',
        modes: ['Dumbbell', 'Barbell', 'Cable', 'Bodyweight'],
        weight: 7.5,
        workingMax: 7.5,
        targetSets: 4,
        targetReps: 12,
        tillFailure: true,
        bwEquivalent: 'Underhand Chin-ups'
      },
      {
        id: 'hammer-curls',
        split: 'pull',
        badge: 'Pull • Brachialis',
        duration: '20:00 min',
        title: 'Hammer Curls',
        defaultPhoto: 'assets/model-hammer-curls.jpg',
        mode: 'Dumbbell',
        modes: ['Dumbbell', 'Cable', 'Bodyweight'],
        weight: 7.5,
        workingMax: 7.5,
        targetSets: 4,
        targetReps: 12,
        tillFailure: true,
        bwEquivalent: 'Neutral-Grip Pull-Ups'
      },
      {
        id: 'deadlift',
        split: 'pull',
        badge: 'Pull • Posterior',
        duration: '30:00 min',
        title: 'Deadlift',
        defaultPhoto: 'assets/model-deadlift.png',
        mode: 'Barbell',
        modes: ['Barbell', 'Smith', 'Dumbbell', 'Bodyweight'],
        weight: 60,
        targetSets: 4,
        targetReps: 8,
        tillFailure: true,
        bwEquivalent: 'Single-Leg RDL / Hip Hinge'
      },
      {
        id: 'smith-squat',
        split: 'legs',
        badge: 'Legs • Compound',
        duration: '35:00 min',
        title: 'Smith Squat',
        defaultPhoto: 'assets/model-smith-squat.jpg',
        mode: 'Smith',
        modes: ['Smith', 'Barbell', 'Dumbbell', 'Bodyweight'],
        weight: 10,
        workingMax: 10,
        targetSets: 4,
        targetReps: 10,
        tillFailure: false,
        bwEquivalent: 'Bulgarian Split / Pistol Squats'
      },
      {
        id: 'leg-press',
        split: 'legs',
        badge: 'Legs • Mass',
        duration: '30:00 min',
        title: 'Leg Press',
        defaultPhoto: 'assets/model-leg-press.jpg',
        mode: 'Machine',
        modes: ['Machine', 'Smith', 'Bodyweight'],
        weight: 30,
        workingMax: 30,
        targetSets: 4,
        targetReps: 12,
        tillFailure: false,
        bwEquivalent: 'Jump Squats / Single-Leg Squat'
      },
      {
        id: 'leg-extension',
        split: 'legs',
        badge: 'Legs • Quads',
        duration: '18:00 min',
        title: 'Leg Extension',
        defaultPhoto: 'assets/model-leg-extension.jpg',
        mode: 'Machine',
        modes: ['Machine', 'Bodyweight'],
        weight: 31,
        workingMax: 31,
        targetSets: 3,
        targetReps: 12,
        tillFailure: true,
        bwEquivalent: 'Sissy Squats / Reverse Nordic'
      },
      {
        id: 'hamstring-curl',
        split: 'legs',
        badge: 'Legs • Hamstrings',
        duration: '18:00 min',
        title: 'Hamstring Curl',
        defaultPhoto: 'assets/model-hamstring-curl.jpg',
        mode: 'Machine',
        modes: ['Machine', 'Dumbbell', 'Bodyweight'],
        weight: 31,
        workingMax: 31,
        targetSets: 3,
        targetReps: 12,
        tillFailure: true,
        bwEquivalent: 'Nordic Hamstring Curls / Glute Bridge'
      },
      {
        id: 'jumping-jacks',
        split: 'warmup',
        isTimed: true,
        defaultSeconds: 90,
        badge: 'Warm-Up • Timed',
        duration: '01:30 min',
        title: 'Jumping Jacks',
        defaultPhoto: 'assets/model-jumping-jacks.jpg',
        mode: 'Bodyweight',
        modes: ['Bodyweight'],
        weight: 0,
        targetSets: 1,
        targetReps: 90,
        tillFailure: false,
        bwEquivalent: '90s Continuous Jumping Jacks'
      },
      {
        id: 'dynamic-warmup',
        split: 'warmup',
        isTimed: true,
        defaultSeconds: 300,
        badge: 'Warm-Up • Mobility',
        duration: '05:00 min',
        title: 'Dynamic Warm-Up',
        defaultPhoto: 'assets/dynamic-warmup.jpg',
        mode: 'Bodyweight',
        modes: ['Bodyweight'],
        weight: 0,
        targetSets: 1,
        targetReps: 300,
        tillFailure: false,
        bwEquivalent: 'Arm Circles, Band Pulls & Hip Openers'
      },
      {
        id: 'full-stretch',
        split: 'warmup',
        isTimed: true,
        defaultSeconds: 240,
        badge: 'Stretch • Recovery',
        duration: '04:00 min',
        title: 'Full Body Stretch',
        defaultPhoto: 'assets/model-full-stretch.jpg',
        mode: 'Bodyweight',
        modes: ['Bodyweight'],
        weight: 0,
        targetSets: 1,
        targetReps: 240,
        tillFailure: false,
        bwEquivalent: 'Hamstring, Chest & Lat Static Stretch'
      },
      {
        id: 'treadmill',
        split: 'cardio',
        isTimed: true,
        defaultSeconds: 600,
        badge: 'Cardio • Incline 6 • Spd 6',
        duration: '10:00 min',
        title: 'Treadmill',
        defaultPhoto: 'assets/model-treadmill.png',
        mode: 'Machine',
        modes: ['Machine', 'Bodyweight'],
        weight: 6,
        targetSets: 1,
        targetReps: 10,
        tillFailure: false,
        bwEquivalent: 'Outdoor Brisk Walk / Jog'
      },
      {
        id: 'spin-bike',
        split: 'cardio',
        isTimed: true,
        defaultSeconds: 1500,
        badge: 'Cardio • Endurance',
        duration: '25:00 min',
        title: 'Spin Bike',
        defaultPhoto: 'https://images.pexels.com/photos/35567443/pexels-photo-35567443/free-photo-of-close-up-of-indoor-exercise-bikes-in-gym.jpeg?auto=compress&cs=tinysrgb&w=900',
        mode: 'Machine',
        modes: ['Machine', 'Bodyweight'],
        weight: 12,
        targetSets: 1,
        targetReps: 25,
        tillFailure: false,
        bwEquivalent: 'High-Knees / Mountain Climbers'
      }
    ],
    schedule: [
      {
        day: 'MON', tag: 'Push', label: 'Push A • Chest, Shoulders & Triceps',
        detail: 'Smith Bench Press, Pec Deck, Shoulder Press, Lateral Raise, Triceps Pulldown',
        exerciseIds: ['jumping-jacks', 'chest-press', 'pec-deck', 'shoulder-press', 'lateral-raise', 'triceps-pulldown']
      },
      {
        day: 'TUE', tag: 'Pull', label: 'Pull A • Back & Biceps',
        detail: 'Lat Pulldown, Assisted Pull-Up, Cable Row, Preacher Curl, Bicep Curls',
        exerciseIds: ['dynamic-warmup', 'lat-pulldown', 'assisted-pullup', 'cable-row', 'preacher-curl', 'bicep-curls']
      },
      {
        day: 'WED', tag: 'Legs', label: 'Legs • Quads & Hamstrings',
        detail: 'Smith Squat, Leg Press, Leg Extension, Hamstring Curl + Stretch',
        exerciseIds: ['jumping-jacks', 'smith-squat', 'leg-press', 'leg-extension', 'hamstring-curl', 'full-stretch']
      },
      {
        day: 'THU', tag: 'Cardio', label: 'Cardio & Conditioning',
        detail: 'Dynamic Warm-Up, Treadmill / Spin Bike + Full Body Stretch',
        exerciseIds: ['dynamic-warmup', 'treadmill', 'spin-bike', 'full-stretch']
      },
      {
        day: 'FRI', tag: 'Push', label: 'Push B • Press, Front/Side Delts & Triceps',
        detail: 'Chest Press (Smith/DB), Shoulder Press, Lateral Raise, Front Raise, Triceps Pulldown',
        exerciseIds: ['jumping-jacks', 'chest-press', 'shoulder-press', 'lateral-raise', 'front-raise', 'triceps-pulldown']
      },
      {
        day: 'SAT', tag: 'Pull', label: 'Pull B • Deadlift, Back & Arms',
        detail: 'Deadlift, Lat Pulldown, Cable Row, Hammer Curls, Bicep Curls (Barbell/DB)',
        exerciseIds: ['dynamic-warmup', 'deadlift', 'lat-pulldown', 'cable-row', 'hammer-curls', 'bicep-curls']
      },
      {
        day: 'SUN', tag: 'Rest', label: 'Rest & Recovery Day',
        detail: 'Full Body Stretch, Sleep 8h+ & Weekly Review',
        exerciseIds: ['full-stretch']
      }
    ],
    dailyOverrides: {},
    workoutLogs: [],
    dailyLogs: {}
  };
}

let state = loadState();

const ui = {
  activeTab: 'home',
  filter: 'all',
  compactCards: false,
  splashSlide: 1,
  selectedDayIdx: new Date().getDay() === 0 ? 6 : new Date().getDay() - 1,
  uploadTargetCardId: 'all',
  player: { activeIdx: 0, seconds: 90, totalSeconds: 90, running: false, timerId: null },
  routinesView: 'date', // 'date' | 'all'
  treadmill: { speed: 6, incline: 6, distanceKm: 0, kcal: 0, elapsedSec: 0 },
  cv: { active: false, stream: null, rafId: null, pose: null, reps: 0, phase: 'READY', locked: false, lastY: null, minY: null, maxY: null }
};

function loadState(uidOverride) {
  const base = createInitialState();
  try {
    const raw = localStorage.getItem(getMobStorageKey(uidOverride));
    if (!raw) return base;
    const parsed = JSON.parse(raw);
    const merged = { ...base, ...parsed };
    // Sync current routine catalog: drop removed legacy IDs, deduplicate, and refresh photos
    const baseById = Object.fromEntries(base.routines.map(r => [r.id, r]));
    const seenIds = new Set();
    merged.routines = (merged.routines || [])
      .filter(r => {
        if (!baseById[r.id] || seenIds.has(r.id)) return false;
        seenIds.add(r.id);
        return true;
      })
      .map(r => ({
        ...r,
        defaultPhoto: baseById[r.id].defaultPhoto,
        modePhotos: baseById[r.id].modePhotos,
        modeWeights: baseById[r.id].modeWeights,
        workingMax: baseById[r.id].workingMax
      }));
    const existingIds = new Set(merged.routines.map(r => r.id));
    base.routines.forEach(r => {
      if (!existingIds.has(r.id)) merged.routines.push(r);
    });
    // One-time calibration sync to user's real stats & max weights
    if ((merged.profile.calibrationVersion || 0) < 2) {
      merged.profile.age = 26;
      merged.profile.calibrationVersion = 2;
      merged.measurements.weight = 72.0;
      merged.measurements.height = 175;
      merged.routines = merged.routines.map(r => {
        const b = baseById[r.id];
        if (!b) return r;
        return {
          ...r,
          weight: b.weight,
          targetSets: b.targetSets,
          targetReps: b.targetReps,
          duration: b.duration,
          defaultSeconds: b.defaultSeconds,
          badge: b.badge,
          setsPlan: undefined
        };
      });
    }
    // Sync progressive schedule exerciseIds into existing localStorage
    if (!Array.isArray(merged.schedule) || merged.schedule.length !== 7 || !merged.schedule[0].exerciseIds) {
      merged.schedule = base.schedule;
    }
    if (!merged.profile.planWeek) merged.profile.planWeek = 1;
    if (!merged.profile.sleepTargetHrs) merged.profile.sleepTargetHrs = 8;
    if (!merged.attendanceLogs || typeof merged.attendanceLogs !== 'object') merged.attendanceLogs = {};
    return merged;
  } catch {
    return base;
  }
}

function saveState() {
  try {
    localStorage.setItem(getMobStorageKey(), JSON.stringify(state));
  } catch {
    showToast('Storage full — clear unused photos in Settings');
  }
}

function getTodayLog() {
  const key = todayISO();
  if (!state.dailyLogs[key]) {
    state.dailyLogs[key] = { waterMl: 0, calories: 0, proteinG: 0, cheatMeals: 0, badHabits: 0, sleepHrs: 0, steps: 0 };
  }
  return state.dailyLogs[key];
}

function showToast(msg) {
  const t = document.getElementById('app-toast');
  t.innerText = msg;
  t.classList.add('show');
  clearTimeout(t._tid);
  t._tid = setTimeout(() => t.classList.remove('show'), 2200);
}

function goScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

function getCardImage(routine) {
  return state.cardImages[routine.id]
    || state.cardImages.all
    || (routine.modePhotos && routine.modePhotos[routine.mode])
    || routine.defaultPhoto;
}

function formatTargetLabel(r) {
  if (r.isTimed || r.split === 'cardio' || r.split === 'warmup') return `Timed • ${r.duration}`;
  return r.tillFailure ? `${r.targetSets} sets × Failure` : `${r.targetSets} sets × ${r.targetReps} reps`;
}

// ============================================================================
// 1. SPLASH & CONSISTENT 9-STEP ONBOARDING
// ============================================================================
function cycleSplashSlide(dir) {
  ui.splashSlide = (ui.splashSlide + dir + 3) % 3;
  document.querySelectorAll('.s-dot').forEach((d, i) => d.classList.toggle('active', i === ui.splashSlide));
  const texts = ['Push • Pull<br>Legs Schedule<br>& BW Alts', 'Customize<br>Weights &<br>Physique', 'Low-Protein<br>Bulk & Habit<br>Tracker'];
  document.getElementById('splash-callout-text').innerHTML = texts[ui.splashSlide];
}

function enterWorkspace() {
  if (!state.onboarding.completed) startOnboardingOrSetup();
  else {
    goScreen('main-shell');
    updateHeaderLabel();
    renderActiveTab();
  }
}

function skipToApp() {
  state.onboarding.completed = true;
  saveState();
  goScreen('main-shell');
  updateHeaderLabel();
  renderActiveTab();
}

function startOnboardingOrSetup() {
  goScreen('onboarding-screen');
  renderOnboardingStep();
}

const OB_STEPS = [
  { title: 'Tell Us About', lime: 'Yourself', sub: "Let's set up your personal fitness profile to create the perfect plan for you.", icon: 'fa-regular fa-user' },
  { title: 'Body', lime: 'Measurements', sub: 'Baseline physique credentials saved directly to your measurement history.', icon: 'fa-solid fa-ruler-vertical' },
  { title: 'Personal', lime: 'Gym Photo', sub: 'Upload your own gym photo for your private athlete cards.', icon: 'fa-solid fa-camera' },
  { title: 'Training', lime: 'Goals', sub: 'Define your experience level, target weight, and focus.', icon: 'fa-solid fa-bullseye' },
  { title: 'Habits &', lime: 'Hydration', sub: 'Track daily water intake and monitor bad habit slips.', icon: 'fa-solid fa-droplet' },
  { title: 'Equipment &', lime: 'PPL Split', sub: 'Select your available gym gear and bodyweight options.', icon: 'fa-solid fa-dumbbell' },
  { title: 'Nutrition &', lime: 'Blueprint', sub: 'Configure bulking calories, cheat limit, and review your plan.', icon: 'fa-solid fa-bolt' }
];

function obPillText(icon, label, id, value, placeholder = '') {
  return `
    <div class="ob-pill-field">
      <div class="ob-pf-icon"><i class="${icon}"></i></div>
      <div class="ob-pf-content">
        <span class="ob-pf-label">${label}</span>
        <input class="ob-pf-input" type="text" id="${id}" value="${value}" placeholder="${placeholder}" />
      </div>
      <div class="ob-pf-status-check"><i class="fa-solid fa-check"></i></div>
    </div>
  `;
}

function obPillDate(icon, label, id, value) {
  return `
    <div class="ob-pill-field">
      <div class="ob-pf-icon"><i class="${icon}"></i></div>
      <div class="ob-pf-content">
        <span class="ob-pf-label">${label}</span>
        <input class="ob-pf-input" type="date" id="${id}" value="${value}" />
      </div>
      <i class="fa-solid fa-chevron-down ob-pf-chevron"></i>
    </div>
  `;
}

function obPillSelect(icon, label, id, options, selectedVal) {
  return `
    <div class="ob-pill-field">
      <div class="ob-pf-icon"><i class="${icon}"></i></div>
      <div class="ob-pf-content">
        <span class="ob-pf-label">${label}</span>
        <select class="ob-pf-select" id="${id}">
          ${options.map(([val, txt]) => `<option value="${val}" ${String(val) === String(selectedVal) ? 'selected' : ''}>${txt}</option>`).join('')}
        </select>
      </div>
      <i class="fa-solid fa-chevron-down ob-pf-chevron"></i>
    </div>
  `;
}

function renderOnboardingStep() {
  const step = Math.min(state.onboarding.step, OB_STEPS.length - 1);
  state.onboarding.step = step;
  const meta = OB_STEPS[step];

  document.getElementById('ob-step-label').innerText = `STEP ${step + 1} OF ${OB_STEPS.length}`;
  document.getElementById('ob-progress-fill').style.width = `${Math.round(((step + 1) / OB_STEPS.length) * 100)}%`;
  document.getElementById('ob-title').innerText = meta.title;
  document.getElementById('ob-title-lime').innerText = meta.lime;
  document.getElementById('ob-sub').innerText = meta.sub;
  document.getElementById('ob-icon-badge').innerHTML = `<i class="${meta.icon}"></i><span class="ob-tile-dot"></span>`;
  document.getElementById('ob-back-btn').style.display = step === 0 ? 'none' : 'flex';
  document.getElementById('ob-next-btn').innerHTML = step === OB_STEPS.length - 1
    ? '<span>Confirm & Launch</span> <i class="fa-solid fa-check"></i>'
    : '<span>Continue</span> <i class="fa-solid fa-arrow-right"></i>';

  document.getElementById('ob-dots-row').innerHTML = OB_STEPS.map((_, i) =>
    `<span class="ob-dot ${i === step ? 'active' : ''}"></span>`
  ).join('');

  const body = document.getElementById('ob-body');
  const p = state.profile;
  const m = state.measurements;

  if (step === 0) {
    const heights = Array.from({ length: 51 }, (_, i) => [150 + i, `${150 + i} cm`]);
    const weights = Array.from({ length: 91 }, (_, i) => [45 + i, `${45 + i} kg`]);
    body.innerHTML = [
      obPillText('fa-regular fa-user', 'Full Name', 'ob-name', p.name, 'Athlete'),
      obPillDate('fa-regular fa-calendar', 'Date of Birth', 'ob-dob', p.dob || '2001-06-15'),
      obPillSelect('fa-solid fa-person', 'Height', 'ob-h', heights, Math.round(m.height)),
      obPillSelect('fa-solid fa-bag-shopping', 'Current Weight', 'ob-w', weights, Math.round(m.weight))
    ].join('');
  } else if (step === 1) {
    const cmRange = (start, end) => Array.from({ length: end - start + 1 }, (_, i) => [start + i, `${start + i} cm`]);
    body.innerHTML = [
      obPillSelect('fa-solid fa-shirt', 'Chest', 'ob-c', cmRange(80, 140), Math.round(m.chest)),
      obPillSelect('fa-solid fa-arrows-left-right', 'Shoulders', 'ob-sh', cmRange(95, 150), Math.round(m.shoulders)),
      obPillSelect('fa-solid fa-hand-fist', 'Arms (Biceps)', 'ob-a', cmRange(25, 55), Math.round(m.arms)),
      obPillSelect('fa-solid fa-ruler-horizontal', 'Waist', 'ob-wa', cmRange(60, 120), Math.round(m.waist)),
      obPillSelect('fa-solid fa-person-walking', 'Thighs', 'ob-th', cmRange(40, 80), Math.round(m.thighs))
    ].join('');
  } else if (step === 2) {
    const preview = state.cardImages.all || DEFAULT_IMGS[0];
    body.innerHTML = `
      <div class="workout-photo-card compact" onclick="triggerCardPhotoUpload('all')">
        <img class="wpc-img" src="${preview}" alt="Preview" />
        <div class="wpc-gradient"></div>
        <div class="wpc-top"><span class="wpc-badge-glass">Private Storage</span><span class="wpc-badge-white"><i class="fa-solid fa-camera"></i> Upload</span></div>
        <div class="wpc-bottom"><div><div class="wpc-sub">Tap to pick your gym photo</div><div class="wpc-title">Default Card Cover</div></div><button class="lime-arrow-btn"><i class="fa-solid fa-plus"></i></button></div>
      </div>
      <div class="ob-card">
        <p style="font-size:13px;color:var(--text-secondary);">Individual workout card images can also be configured anytime in <strong>Settings → Card Images</strong>.</p>
      </div>
    `;
  } else if (step === 3) {
    const goalWeights = Array.from({ length: 91 }, (_, i) => [45 + i, `${45 + i} kg`]);
    body.innerHTML = [
      obPillSelect('fa-solid fa-fire', 'Physique Phase', 'ob-phase', [['Bulking', 'Bulking (Mass)'], ['Recomp', 'Body Recomp'], ['Cutting', 'Cutting']], p.phase),
      obPillSelect('fa-solid fa-medal', 'Experience Level', 'ob-exp', [['Beginner', 'Beginner'], ['Intermediate', 'Intermediate'], ['Advanced', 'Advanced']], p.experience),
      obPillSelect('fa-solid fa-bullseye', 'Target Weight', 'ob-gw', goalWeights, Math.round(p.goalWeightKg))
    ].join('');
  } else if (step === 4) {
    const waterOpts = [2000, 2500, 3000, 3200, 3500, 4000, 4500].map(v => [v, `${(v / 1000).toFixed(1)} L / day`]);
    body.innerHTML = [
      obPillText('fa-solid fa-ban', 'Bad Habit to Monitor', 'ob-habit', p.badHabitName, 'e.g., Late Night Sugar'),
      obPillSelect('fa-solid fa-droplet', 'Daily Hydration Target', 'ob-water', waterOpts, p.dailyWaterTargetMl)
    ].join('');
  } else if (step === 5) {
    const allEq = ['Dumbbell', 'Barbell', 'Smith', 'Machine', 'Bodyweight'];
    body.innerHTML = `
      <div class="ob-card">
        <span class="ob-pf-label">Available Equipment (Tap to Toggle)</span>
        <div class="chip-select-grid">
          ${allEq.map(eq => `<div class="sel-chip ${p.equipment.includes(eq) ? 'active' : ''}" onclick="toggleObEquipment('${eq}')">${eq}</div>`).join('')}
        </div>
      </div>
      <div class="ob-card lime">
        <strong>Push • Pull • Legs + Till Failure</strong>
        <p style="font-size:13px;">Every exercise supports configurable sets, reps or Till Failure, full set records, and Bodyweight equivalents.</p>
      </div>
    `;
  } else if (step === 6) {
    const calOpts = [2000, 2200, 2400, 2600, 2800, 2900, 3000, 3200, 3500].map(c => [c, `${c} kcal / day`]);
    const cheatOpts = [0, 1, 2, 3, 4].map(n => [n, `${n} meal${n === 1 ? '' : 's'} / week`]);
    body.innerHTML = [
      obPillSelect('fa-solid fa-utensils', 'Protein Strategy', 'ob-lowpro', [['true', 'Low-Protein Bulking (Surplus Focus)'], ['false', 'Standard High-Protein']], String(p.lowProteinMode)),
      obPillSelect('fa-solid fa-bolt', 'Daily Calorie Target', 'ob-cal', calOpts, p.dailyCalorieTarget),
      obPillSelect('fa-solid fa-pizza-slice', 'Weekly Cheat Meal Limit', 'ob-cheat', cheatOpts, p.weeklyCheatLimit),
      obPillText('fa-solid fa-shield-heart', 'Injuries / Limitations (Optional)', 'ob-inj', p.injuries, 'None')
    ].join('');
  }
}

function toggleObEquipment(eq) {
  const idx = state.profile.equipment.indexOf(eq);
  if (idx >= 0 && state.profile.equipment.length > 1) state.profile.equipment.splice(idx, 1);
  else if (idx < 0) state.profile.equipment.push(eq);
  renderOnboardingStep();
}

function captureOnboardingInputs() {
  const step = state.onboarding.step;
  if (step === 0) {
    state.profile.name = document.getElementById('ob-name').value.trim() || 'Athlete';
    state.profile.dob = document.getElementById('ob-dob').value || '2001-06-15';
    state.measurements.height = parseFloat(document.getElementById('ob-h').value) || 175;
    state.measurements.weight = parseFloat(document.getElementById('ob-w').value) || 72;
  } else if (step === 1) {
    state.measurements.chest = parseFloat(document.getElementById('ob-c').value) || 100;
    state.measurements.shoulders = parseFloat(document.getElementById('ob-sh').value) || 118;
    state.measurements.arms = parseFloat(document.getElementById('ob-a').value) || 36.5;
    state.measurements.waist = parseFloat(document.getElementById('ob-wa').value) || 78;
    state.measurements.thighs = parseFloat(document.getElementById('ob-th').value) || 56;
  } else if (step === 3) {
    state.profile.phase = document.getElementById('ob-phase').value || 'Bulking';
    state.profile.experience = document.getElementById('ob-exp').value || 'Intermediate';
    state.profile.goalWeightKg = parseFloat(document.getElementById('ob-gw').value) || 78;
  } else if (step === 4) {
    state.profile.badHabitName = document.getElementById('ob-habit').value.trim() || 'Bad Habit';
    state.profile.dailyWaterTargetMl = parseInt(document.getElementById('ob-water').value, 10) || 3200;
  } else if (step === 6) {
    state.profile.lowProteinMode = document.getElementById('ob-lowpro').value === 'true';
    state.profile.dailyCalorieTarget = parseInt(document.getElementById('ob-cal').value, 10) || 2900;
    state.profile.weeklyCheatLimit = parseInt(document.getElementById('ob-cheat').value, 10) || 2;
    state.profile.injuries = document.getElementById('ob-inj').value.trim() || 'None';
  }
}

function obStep(delta) {
  captureOnboardingInputs();
  const next = state.onboarding.step + delta;
  if (next < 0) return;
  if (next >= OB_STEPS.length) {
    state.onboarding.completed = true;
    if (state.measurementHistory.length === 0) {
      state.measurementHistory.push({ date: todayISO(), ...state.measurements });
    }
    saveState();
    goScreen('main-shell');
    updateHeaderLabel();
    renderActiveTab();
    showToast('Athlete Profile Saved');
    return;
  }
  state.onboarding.step = next;
  saveState();
  renderOnboardingStep();
}

function updateHeaderLabel() {
  const el = document.getElementById('header-athlete-label');
  if (el) el.innerText = `${state.profile.name.toUpperCase()} • ${state.profile.phase.toUpperCase()}`;
}

// ============================================================================
// 2. MAIN SHELL & 5-TAB NAVIGATION (PIN-POINT REFERENCE MATCH)
// ============================================================================
function setCardDensity(compact) {
  ui.compactCards = compact;
  if (ui.activeTab === 'workout') renderActiveTab();
}

function filterRoutines(key, el) {
  ui.filter = key;
  document.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
  if (el) el.classList.add('active');
  renderActiveTab();
}

function switchTab(tab, btnEl) {
  ui.activeTab = tab;
  document.querySelectorAll('.btab-item').forEach(b => b.classList.remove('active'));
  const targetBtn = btnEl || document.querySelector(`.btab-item[data-tab="${tab}"]`);
  if (targetBtn) targetBtn.classList.add('active');
  renderActiveTab();
  const area = document.getElementById('tab-content-area');
  if (area) area.scrollTop = 0;
}

function renderActiveTab() {
  const area = document.getElementById('tab-content-area');
  if (!area) return;
  if (ui.activeTab === 'home') renderHomeTab(area);
  else if (ui.activeTab === 'progress') renderAnalyticsTab(area);
  else if (ui.activeTab === 'workout') renderRoutinesTab(area);
  else if (ui.activeTab === 'hisher') renderMobHisHerTab(area);
  else if (ui.activeTab === 'wrapped') renderMobWrappedTab(area);
  else if (ui.activeTab === 'recovery') renderLifestyleTab(area);
  else renderSettingsTab(area);
}

function getGreetingTime() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

let _mobSelectedMuscle = 'chest';

function mobHoverMuscle(slug, label) {
  document.querySelectorAll('.mm-muscle.is-hover').forEach(p => p.classList.remove('is-hover'));
  if (slug) {
    document.querySelectorAll(`.mm-muscle[data-muscle="${slug}"]`).forEach(p => p.classList.add('is-hover'));
  }
  const el = document.getElementById('mob-mm-hover-lbl');
  if (el) {
    const curLbl = (window.MYBOD_MUSCLE_META && window.MYBOD_MUSCLE_META[_mobSelectedMuscle]?.label) || _mobSelectedMuscle;
    el.textContent = label || curLbl;
  }
}

function mobSelectMuscle(slug) {
  if (!slug) return;
  _mobSelectedMuscle = slug;
  const host = document.getElementById('mob-muscle-plan-card');
  if (host) host.outerHTML = renderMobMuscleGroupCard();
}

function renderMobMuscleGroupCard() {
  if (!window.MYBOD_renderSingleBodySide || !window.MYBOD_MUSCLE_META) return '';
  const uid = localStorage.getItem('mybod_user_id') || '';
  const gender = (uid === 'momo' || state.profile.gender === 'female') ? 'female' : 'male';
  const activeMeta = window.MYBOD_MUSCLE_META[_mobSelectedMuscle] || window.MYBOD_MUSCLE_META.chest;
  const matched = activeMeta.exIds.map(id => state.routines.find(r => r.id === id)).filter(Boolean);
  const list = matched.length ? matched : state.routines.slice(0, 3);
  const frontSvg = window.MYBOD_renderSingleBodySide(gender, 'front', _mobSelectedMuscle, 'mobHoverMuscle', 'mobSelectMuscle');
  const backSvg = window.MYBOD_renderSingleBodySide(gender, 'back', _mobSelectedMuscle, 'mobHoverMuscle', 'mobSelectMuscle');
  return `
    <div id="mob-muscle-plan-card" class="studio-card" style="padding:14px;">
      <div class="sc-header" style="margin-bottom:8px;">
        <span class="sc-title" style="font-size:13px;"><i class="fa-solid fa-child-reaching"></i> Muscle Group Plans</span>
        <span id="mob-mm-hover-lbl" class="sc-badge">${activeMeta.label}</span>
      </div>
      <div class="mob-mm-bodies">
        <div>${frontSvg}</div>
        <div>${backSvg}</div>
      </div>
      <div style="font-size:11px;color:#6E6E6A;text-align:center;margin:6px 0 8px;">Tap any muscle group to load its plan</div>
      <div style="display:flex;flex-direction:column;gap:6px;">
        ${list.map(r => {
          const idx = state.routines.indexOf(r);
          return `
            <div onclick="openPlayer(${idx})" style="display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:12px;background:var(--bg-warm);border:1px solid var(--border-subtle);cursor:pointer;">
              <img src="${getCardImage(r)}" alt="${r.title}" style="width:36px;height:36px;border-radius:8px;object-fit:cover;background:#FFF;" />
              <div style="flex:1;min-width:0;">
                <div style="font-size:12.5px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${r.title}</div>
                <div style="font-size:11px;color:#6E6E6A;">${r.targetSets} × ${r.targetReps} • ${r.weight} kg</div>
              </div>
              <i class="fa-solid fa-play" style="font-size:11px;color:var(--ink);"></i>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

function getMobWidgetPrefs() {
  const uid = localStorage.getItem('mybod_user_id') || 'guest';
  const def = {
    enabled: true,
    layout: 'detailed', // 'detailed' | 'compact' | 'ring'
    theme: 'light',     // 'light' | 'dark' | 'accent'
    showSetsCount: true,
    showProgressBar: true,
    showQuickLog: true,
    showBurn: true,
    showCompleted: true,
    customTitle: "Today's Sets"
  };
  try {
    const saved = JSON.parse(localStorage.getItem(`mybod_widget_prefs_${uid}`) || 'null');
    if (saved && typeof saved === 'object') return { ...def, ...saved };
  } catch {}
  return def;
}

function saveMobWidgetPref(patch) {
  const uid = localStorage.getItem('mybod_user_id') || 'guest';
  const next = { ...getMobWidgetPrefs(), ...patch };
  localStorage.setItem(`mybod_widget_prefs_${uid}`, JSON.stringify(next));
  renderActiveTab();
  if (document.getElementById('sheet-backdrop')?.classList.contains('open')) openSheet('widget_config');
}

function quickLogTodayWidgetSet(exId) {
  const r = (state.routines || []).find(x => x.id === exId);
  if (!r) return;
  const reps = Math.max(1, parseInt(r.targetReps, 10) || 10);
  const weightKg = r.mode === 'Bodyweight' ? Number(state.measurements.weight || 70) : Number(r.weight || 20);
  const zone = getRepZone(reps);
  const isTimed = isTimedExercise(r);
  state.workoutLogs.push({
    id: Date.now(),
    date: todayISO(),
    exerciseId: r.id,
    title: r.title,
    mode: r.mode,
    rawWeight: isTimed ? (r.defaultSeconds || 120) : weightKg,
    unit: isTimed ? 'sec' : 'kg',
    weight: isTimed ? 0 : weightKg,
    reps,
    intensityPct: zone.intensityPct,
    breakSec: zone.breakSec,
    repColor: zone.color,
    repText: zone.text,
    zoneLabel: zone.label,
    note: 'Quick-logged from Today\'s Sets widget',
    volume: isTimed ? 0 : weightKg * reps
  });
  saveState();
  renderActiveTab();
  showToast(`✓ +1 set logged for ${r.title}`);
}

function renderMobTodaysSetsWidget(rep, info) {
  const wp = getMobWidgetPrefs();
  if (!wp.enabled) return '';
  const totalTargetSets = rep.exercisesBreakdown.reduce((s, x) => s + (x.targetSets || 0), 0);
  const totalDoneSets = rep.exercisesBreakdown.reduce((s, x) => s + (x.setsDone || 0), 0);
  const visibleRows = wp.showCompleted ? rep.exercisesBreakdown : rep.exercisesBreakdown.filter(x => x.status !== 'done');
  const cardCls = wp.theme === 'dark' ? 'dark' : (wp.theme === 'accent' ? 'lime' : '');
  const mutedCol = wp.theme === 'dark' ? 'rgba(255,255,255,0.72)' : '#6E6E6A';
  const rowBg = wp.theme === 'dark' ? 'rgba(255,255,255,0.08)' : (wp.theme === 'accent' ? 'rgba(255,255,255,0.68)' : '#F6F7F4');

  return `
    <div class="studio-card ${cardCls}" style="padding:14px 16px;">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
        <div style="min-width:0;">
          <div style="font-size:13.5px;font-weight:800;display:flex;align-items:center;gap:6px;">
            <i class="fa-solid fa-layer-group"></i> ${mobEscHtml(wp.customTitle || "Today's Sets")}
          </div>
          <div style="font-size:11px;color:${mutedCol};margin-top:2px;">
            ${wp.showSetsCount ? `<strong>${totalDoneSets}/${totalTargetSets}</strong> sets • ` : ''}${rep.completionPct}% complete${wp.showBurn ? ` • ${rep.todayKcalBurned} kcal • ${rep.todayGymMin}m` : ''}
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
          ${wp.layout === 'ring' ? `
            <div style="position:relative;width:42px;height:42px;display:flex;align-items:center;justify-content:center;">
              <svg width="42" height="42" viewBox="0 0 42 42" style="transform:rotate(-90deg);">
                <circle cx="21" cy="21" r="16" fill="none" stroke="rgba(128,128,128,0.22)" stroke-width="5" />
                <circle cx="21" cy="21" r="16" fill="none" stroke="${rep.completionPct >= 100 ? '#16A34A' : 'var(--accent-strong)'}" stroke-width="5" stroke-linecap="round"
                        stroke-dasharray="100.5" stroke-dashoffset="${(100.5 * (1 - rep.completionPct / 100)).toFixed(1)}" />
              </svg>
              <span style="position:absolute;font-size:9.5px;font-weight:800;">${rep.completionPct}%</span>
            </div>
          ` : ''}
          <button type="button" class="mini-pill-btn" style="padding:5px 10px;font-size:10.5px;" onclick="openSheet('widget_config')" title="Customize Today's Sets Widget">
            <i class="fa-solid fa-sliders"></i> Custom
          </button>
        </div>
      </div>

      ${wp.showProgressBar ? `
        <div style="height:7px;background:rgba(128,128,128,0.18);border-radius:999px;overflow:hidden;margin-bottom:10px;">
          <div style="height:100%;width:${rep.completionPct}%;background:${rep.completionPct >= 100 ? '#16A34A' : (wp.theme === 'dark' ? 'var(--accent-lime)' : '#171717')};border-radius:999px;transition:width .3s;"></div>
        </div>
      ` : ''}

      ${wp.layout === 'compact' ? `
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          ${visibleRows.map(item => `
            <button type="button" onclick="${wp.showQuickLog ? `quickLogTodayWidgetSet('${item.id}')` : (item.routineIdx >= 0 ? `openPlayer(${item.routineIdx})` : `switchTab('workout')`)}"
                    style="border:1px solid rgba(128,128,128,0.2);border-radius:10px;padding:6px 9px;font-size:11px;font-weight:700;cursor:pointer;background:${item.status === 'done' ? '#16A34A' : rowBg};color:${item.status === 'done' ? '#FFF' : (wp.theme === 'dark' ? '#FFF' : '#171717')};">
              ${item.status === 'done' ? '✓' : (wp.showQuickLog ? '+1' : '○')} ${mobEscHtml(item.title)} (${item.setsDone}/${item.targetSets})
            </button>
          `).join('') || `<span style="font-size:12px;color:${mutedCol};">All sets done! 🎉</span>`}
        </div>
      ` : `
        <div style="display:flex;flex-direction:column;gap:7px;">
          ${visibleRows.length === 0
            ? `<div style="font-size:12px;color:${mutedCol};padding:6px 0;">${rep.doneCount > 0 ? 'All sets completed for today! 🏆' : 'Rest day or open Workouts to begin.'}</div>`
            : visibleRows.map(item => `
              <div onclick="${item.routineIdx >= 0 ? `openPlayer(${item.routineIdx})` : `switchTab('workout')`}"
                   style="display:flex;align-items:center;gap:9px;padding:7px 9px;border-radius:12px;cursor:pointer;background:${item.status === 'done' && wp.theme === 'light' ? '#ECFDF5' : rowBg};border:1px solid rgba(128,128,128,0.16);">
                <img src="${item.img}" alt="" style="width:32px;height:32px;border-radius:8px;object-fit:cover;flex-shrink:0;" />
                <div style="flex:1;min-width:0;">
                  <div style="font-size:12.5px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${mobEscHtml(item.title)}</div>
                  <div style="font-size:10.5px;color:${mutedCol};">${item.setsDone}/${item.targetSets} sets${wp.showBurn && item.kcalBurned > 0 ? ` • ${item.kcalBurned} kcal • ${item.minSpent}m` : ''}</div>
                </div>
                ${wp.showQuickLog ? `
                  <button type="button" onclick="event.stopPropagation();quickLogTodayWidgetSet('${item.id}')"
                          style="border:none;border-radius:999px;padding:5px 9px;font-size:10.5px;font-weight:800;cursor:pointer;background:var(--accent-lime);color:var(--accent-ink);">
                    +1 Set
                  </button>
                ` : ''}
                <span style="font-size:10.5px;font-weight:800;padding:3px 8px;border-radius:999px;background:${item.status === 'done' ? '#16A34A' : (item.status === 'partial' ? '#F59E0B' : '#E5E7EB')};color:${item.status === 'pending' ? '#4B5563' : '#FFFFFF'};">
                  ${item.status === 'done' ? '✓' : `${item.pct}%`}
                </span>
              </div>
            `).join('')}
        </div>
      `}
    </div>
  `;
}

function renderHomeTab(area) {
  const info = getTodayPlanInfo();
  const log = getTodayLog();
  const m = state.measurements;
  const p = state.profile;
  const avatarImg = getMobProfileAvatarUrl();
  const rep = computeMobWorkoutReport();
  const totalHrsStr = rep.totalGymMin >= 60 ? `${Math.floor(rep.totalGymMin / 60)}h ${rep.totalGymMin % 60}m` : `${rep.totalGymMin}m`;
  const max7Min = Math.max(20, ...rep.recent7Gym.map(x => x.min));
  const heroPortrait = 'assets/model-lat-pulldown.jpg';
  const waterL = (log.waterMl / 1000).toFixed(1);
  const waterTargetL = (p.dailyWaterTargetMl / 1000).toFixed(1);
  const waterPct = Math.min(100, Math.round((log.waterMl / Math.max(1, p.dailyWaterTargetMl)) * 100));
  const recLabel = log.sleepHrs >= 7 ? 'Good' : (log.sleepHrs > 0 ? 'Fair' : 'Log');
  const recColor = log.sleepHrs >= 7 ? '#16A34A' : '#171717';

  // Unique training days logged in last 7 days
  const uniqueDays = new Set(state.workoutLogs.map(l => l.date));
  const weeklyTarget = 4;
  const sessionsDone = Math.min(weeklyTarget, uniqueDays.size);

  // Goal progress % computed from real weight delta
  const startW = state.measurementHistory.length ? state.measurementHistory[0].weight : m.weight;
  const totalNeeded = Math.abs(p.goalWeightKg - startW);
  const achieved = Math.abs(m.weight - startW);
  const goalPct = totalNeeded > 0 ? Math.min(100, Math.max(0, Math.round((achieved / totalNeeded) * 100))) : 0;
  const ringCirc = 213.6;
  const ringOffset = ringCirc * (1 - Math.max(0.04, goalPct / 100));

  const todayIdx = new Date().getDay() === 0 ? 6 : new Date().getDay() - 1;
  const dayLetters = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const splitRoutines = state.routines.filter(r => r.split === info.activeTag.toLowerCase());
  const todayImg = splitRoutines[0] ? getCardImage(splitRoutines[0]) : DEFAULT_IMGS[0];
  const weightDelta = (m.weight - startW).toFixed(1);

  // Real Weight Sparkline SVG
  const hist = state.measurementHistory.length >= 2
    ? state.measurementHistory.slice(-4)
    : [{ weight: m.weight }, { weight: m.weight }];
  const wVals = hist.map(h => h.weight);
  const wMin = Math.min(...wVals) - 1, wMax = Math.max(...wVals) + 1;
  const sparkPts = wVals.map((v, i) => {
    const x = 10 + (i / Math.max(1, wVals.length - 1)) * 120;
    const y = 34 - ((v - wMin) / (wMax - wMin || 1)) * 24;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');

  area.innerHTML = `
    <!-- Top Header -->
    <div class="home-header">
      <div class="home-brand-lockup" onclick="goScreen('splash-screen')">
        <span class="home-brand-italic">MYBOD</span>
        <span class="home-brand-sub">PERSONAL ATHLETE</span>
      </div>
      <div class="home-header-right">
        ${(state.permissions?.hisher !== false) ? `<button class="home-bell-btn" onclick="switchTab('hisher')" title="His-Her Care"><i class="fa-solid fa-heart" style="color:#EF4444;"></i></button>` : ''}
        ${(state.permissions?.inbox !== false) ? `<button class="home-bell-btn" onclick="openInboxScreen()" title="Athlete Inbox"><i class="fa-regular fa-comment-dots"></i></button>` : ''}
        <button class="home-bell-btn" onclick="openSheet('coach')" title="Coach & Alerts">
          <i class="fa-regular fa-bell"></i>
          <span class="home-bell-dot"></span>
        </button>
        <img class="home-avatar-img" src="${avatarImg}" alt="Athlete" onclick="openSheet('view_avatar')" title="View profile photo" />
      </div>
    </div>

    <!-- Hero Greeting + Portrait -->
    ${!navigator.onLine
      ? `<div style="background:#171717;color:#DFF553;padding:8px 14px;border-radius:14px;font-size:11.5px;font-weight:700;display:flex;justify-content:space-between;align-items:center;"><span><i class="fa-solid fa-wifi"></i> Offline Mode — Workouts &amp; logs saved safely on phone</span><span>LOCAL ✓</span></div>`
      : ''}
    ${(_mobOfflinePack && _mobOfflinePack.active)
      ? `<div id="mob-home-dl-bar" style="background:var(--accent-soft);color:var(--accent-soft-ink);padding:9px 14px;border-radius:14px;font-size:11.5px;font-weight:700;display:flex;justify-content:space-between;align-items:center;"><span><i class="fa-solid fa-cloud-arrow-down"></i> ${mobEscHtml(_mobOfflinePack.statusText || 'Downloading offline content...')}</span><span>${_mobOfflinePack.pct || 0}%</span></div>`
      : ''}
    ${(_latestServerInfo && _latestServerInfo.version && _latestServerInfo.version !== MYBOD_CLIENT_VERSION)
      ? `<div onclick="checkAndUpdateApp()" style="background:var(--accent-lime);color:var(--accent-ink);padding:10px 14px;border-radius:14px;font-size:12px;font-weight:700;display:flex;justify-content:space-between;align-items:center;cursor:pointer;"><span>🚀 New Update v${_latestServerInfo.version} Ready — Tap for Instant In-App Update</span><i class="fa-solid fa-cloud-arrow-down"></i></div>`
      : ''}
    ${(/iPhone|iPad|iPod/i.test(navigator.userAgent) && !(window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone))
      ? `<div onclick="openSheet('ios_install')" style="background:var(--accent-soft);color:var(--accent-soft-ink);padding:10px 14px;border-radius:14px;font-size:12px;font-weight:700;display:flex;justify-content:space-between;align-items:center;cursor:pointer;"><span>📱 Add MYBOD to iPhone 15 Home Screen for App Mode &amp; Push</span><i class="fa-solid fa-chevron-right"></i></div>`
      : ''}
    <div class="home-hero-block">
      <div class="home-hero-copy">
        <h1 class="home-greeting">${getGreetingTime()},<br>${p.name}.</h1>
        <p class="home-greeting-sub">Your week is taking shape. Keep pushing!</p>
        <button class="home-start-btn" onclick="stickOrContinueToday()">
          <i class="fa-solid fa-play home-start-play"></i>
          <span>Start workout</span>
          <i class="fa-solid fa-arrow-right" style="font-size:11px;"></i>
        </button>
      </div>
      <div class="home-hero-portrait-wrap">
        <img class="home-hero-portrait" src="${heroPortrait}" alt="${p.name}" />
      </div>
    </div>

    <!-- 4-Column Quick Stats -->
    <div class="stat-4-grid">
      <div class="stat-mini-card" onclick="switchTab('workout')">
        <i class="fa-solid fa-dumbbell stat-mini-icon"></i>
        <span class="stat-mini-val">${sessionsDone}/${weeklyTarget}</span>
        <span class="stat-mini-lbl">Workouts</span>
      </div>
      <div class="stat-mini-card" onclick="openSheet('meal')">
        <i class="fa-solid fa-fire stat-mini-icon"></i>
        <span class="stat-mini-val">${log.calories}</span>
        <span class="stat-mini-lbl">/ ${p.dailyCalorieTarget} kcal</span>
      </div>
      <div class="stat-mini-card" onclick="addWater(250)">
        <i class="fa-solid fa-droplet stat-mini-icon"></i>
        <span class="stat-mini-val">${waterL} / ${waterTargetL}L</span>
        <div class="stat-mini-bar"><div style="width:${waterPct}%"></div></div>
      </div>
      <div class="stat-mini-card" onclick="switchTab('recovery')">
        <i class="fa-solid fa-moon stat-mini-icon"></i>
        <span class="stat-mini-val" style="color:${recColor};">${recLabel}</span>
        <span class="stat-mini-lbl">Recovery</span>
      </div>
    </div>

    <!-- 2-Column Bento: Your Goal + This Week -->
    <div class="bento-2-grid">
      <div class="bento-card" onclick="switchTab('progress')" style="cursor:pointer;">
        <div class="bento-top">
          <div>
            <div>Your Goal</div>
            <div class="bento-title-lg">${p.phase === 'Bulking' ? 'Build Mass' : p.phase}</div>
          </div>
          <i class="fa-solid fa-chevron-right" style="font-size:11px;"></i>
        </div>
        <div style="display:flex;align-items:center;gap:10px;margin-top:10px;">
          <div style="position:relative;width:76px;height:76px;display:flex;align-items:center;justify-content:center;">
            <svg width="76" height="76" viewBox="0 0 76 76" style="transform:rotate(-90deg);">
              <circle cx="38" cy="38" r="34" fill="none" stroke="#ECECE8" stroke-width="7" />
              <circle cx="38" cy="38" r="34" fill="none" stroke="var(--accent-strong)" stroke-width="7" stroke-linecap="round"
                      stroke-dasharray="${ringCirc}" stroke-dashoffset="${ringOffset}" />
            </svg>
            <strong style="position:absolute;font-size:16px;">${goalPct}%</strong>
          </div>
          <div style="font-size:11px;color:#6E6E6A;line-height:1.4;">
            <strong style="color:#171717;display:block;">${m.weight} → ${p.goalWeightKg}kg</strong>
            <span>${p.lowProteinMode ? 'Low-Pro Bulk' : 'Standard'}</span>
          </div>
        </div>
      </div>

      <div class="bento-card" onclick="switchTab('recovery')" style="cursor:pointer;">
        <div class="bento-top">
          <div>
            <div>This Week</div>
            <div class="bento-title-lg" style="font-size:13px;">Training Consistency</div>
          </div>
          <i class="fa-solid fa-chevron-right" style="font-size:11px;"></i>
        </div>
        <div style="font-size:11px;color:#6E6E6A;text-align:right;margin-top:2px;">${sessionsDone} / ${weeklyTarget} sessions</div>
        <div class="week-bars-grid">
          ${dayLetters.map((d, i) => {
            const isToday = i === todayIdx;
            const schedTag = state.schedule[i]?.tag || 'Rest';
            const active = schedTag !== 'Rest';
            const h = active ? (isToday ? 46 : 38 + (i % 3) * 8) : 20;
            return `
              <div class="wb-col">
                <div class="wb-bar ${active ? 'done' : ''} ${isToday ? 'today' : ''}" style="height:${h}px;"></div>
                <span class="wb-lbl" style="${isToday ? 'color:#171717;font-weight:800;' : ''}">${d}</span>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    </div>

    <!-- Today's Focus Banner -->
    <div class="focus-banner" onclick="openSheet('overwrite_today')">
      <div class="focus-icon-circle"><i class="fa-regular fa-lightbulb"></i></div>
      <div style="flex:1;">
        <div class="focus-kicker">TODAY'S FOCUS • ${info.dateLabel.toUpperCase()}</div>
        <div class="focus-text">Today is ${info.label}. Tap to stick or overwrite.</div>
      </div>
      <i class="fa-solid fa-chevron-right" style="font-size:12px;color:#6E6E6A;"></i>
    </div>

    <!-- Today's Workout Feature Card -->
    <div class="today-workout-card">
      <div>
        <div style="font-size:12px;font-weight:600;color:#6E6E6A;display:flex;align-items:center;gap:6px;">
          <i class="fa-solid fa-dumbbell"></i> Today's Workout
        </div>
        <div style="font-size:20px;font-weight:700;letter-spacing:-0.02em;margin-top:4px;line-height:1.15;">
          ${info.label}
        </div>
        <div style="font-size:12px;color:#6E6E6A;margin:4px 0 12px 0;">
          ${rep.doneCount}/${rep.totalPlanned} exercises done • <strong>${rep.completionPct}%</strong> report • ${rep.todayKcalBurned} kcal burned
        </div>
        <button class="home-start-btn" style="padding:10px 16px;" onclick="switchTab('workout')">
          <span>${rep.completionPct >= 100 ? 'Workout Complete 🏆' : (rep.todaySets > 0 ? 'Continue Workout' : 'View Workout')}</span>
          <i class="fa-solid fa-arrow-right" style="font-size:11px;"></i>
        </button>
      </div>
      <img class="tw-img" src="${todayImg}" alt="Today's Workout" />
    </div>

    <!-- Visual Dashboard: Calories Burned + Overall Time Spent in Gym + Done Exercises -->
    <div class="bento-2-grid">
      <div class="bento-card" onclick="switchTab('workout')" style="cursor:pointer;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:12px;font-weight:700;display:flex;align-items:center;gap:6px;">
            <i class="fa-solid fa-fire-flame-curved" style="color:#F97316;"></i> Calories Burned
          </span>
          <span style="font-size:10.5px;font-weight:700;background:#FFF7ED;color:#EA580C;padding:2px 8px;border-radius:999px;">Today</span>
        </div>
        <div style="display:flex;align-items:baseline;gap:6px;margin-top:8px;">
          <strong style="font-size:24px;letter-spacing:-0.5px;">${rep.todayKcalBurned}</strong>
          <span style="font-size:12px;color:#6E6E6A;font-weight:600;">kcal</span>
        </div>
        <div style="height:6px;background:#ECECE8;border-radius:999px;overflow:hidden;margin:8px 0 6px;">
          <div style="height:100%;width:${Math.min(100, Math.round((rep.todayKcalBurned / 450) * 100))}%;background:linear-gradient(90deg,#FB923C,#EF4444);border-radius:999px;"></div>
        </div>
        <div style="font-size:11px;color:#6E6E6A;">All-time burned: <strong style="color:#171717;">${rep.totalKcalBurned.toLocaleString()} kcal</strong></div>
      </div>

      <div class="bento-card" onclick="switchTab('progress')" style="cursor:pointer;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:12px;font-weight:700;display:flex;align-items:center;gap:6px;">
            <i class="fa-solid fa-stopwatch" style="color:#16A34A;"></i> Gym Time
          </span>
          <span style="font-size:10.5px;font-weight:700;background:#ECFDF5;color:#059669;padding:2px 8px;border-radius:999px;">${rep.totalSessions} days</span>
        </div>
        <div style="display:flex;align-items:baseline;gap:6px;margin-top:8px;">
          <strong style="font-size:24px;letter-spacing:-0.5px;">${rep.todayGymMin}</strong>
          <span style="font-size:12px;color:#6E6E6A;font-weight:600;">min today</span>
        </div>
        <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;align-items:end;height:36px;margin:6px 0 4px;">
          ${rep.recent7Gym.map(d => {
            const h = d.min > 0 ? Math.max(8, Math.round((d.min / max7Min) * 32)) : 4;
            return `<div title="${d.day}: ${d.min}m • ${d.kcal} kcal" style="height:${h}px;border-radius:4px;background:${d.isToday ? 'var(--accent-lime)' : (d.min > 0 ? '#171717' : '#E5E7EB')};"></div>`;
          }).join('')}
        </div>
        <div style="font-size:11px;color:#6E6E6A;">Overall total: <strong style="color:#171717;">${totalHrsStr}</strong></div>
      </div>
    </div>

    <!-- Customizable Today's Sets Widget -->
    ${renderMobTodaysSetsWidget(rep, info)}

    <!-- 24/7 Live Steps + Attendance + Year-End Wrapped Quick Strip -->
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
      <div class="studio-card" style="padding:12px 14px;cursor:pointer;" onclick="switchTab('recovery')">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:11.5px;font-weight:700;"><i class="fa-solid fa-shoe-prints" style="color:var(--accent-strong);"></i> 24/7 Steps</span>
          <span style="font-size:9.5px;font-weight:700;padding:2px 6px;border-radius:999px;background:${isMob247StepsActive() ? '#ECFDF5' : '#F3F4F6'};color:${isMob247StepsActive() ? '#059669' : '#6B7280'};">${isMob247StepsActive() ? 'LIVE' : 'OFF'}</span>
        </div>
        <div id="mob-home-steps-val" style="font-size:20px;font-weight:800;margin-top:4px;">${Number(log.steps || 0).toLocaleString()}</div>
        <div style="font-size:10.5px;color:#6E6E6A;">${(Number(log.steps || 0) * 0.00076).toFixed(1)} km today • Tap to manage</div>
      </div>
      <div class="studio-card lime" style="padding:12px 14px;cursor:pointer;" onclick="switchTab('wrapped')">
        <div style="font-size:11.5px;font-weight:800;"><i class="fa-solid fa-sparkles"></i> ${new Date().getFullYear()} WRAPPED</div>
        <div style="font-size:16px;font-weight:800;margin-top:4px;">Year-End Review</div>
        <div style="font-size:10.5px;opacity:0.88;">Gym days, curls, skipped legs &amp; fun facts →</div>
      </div>
    </div>

    <!-- Interactive Muscle Group Selected Exercise Plans -->
    ${renderMobMuscleGroupCard()}

    <!-- Recent Progress + AI Coach Insight -->
    <div class="bento-2-grid">
      <div class="bento-card" onclick="switchTab('progress')" style="cursor:pointer;">
        <div style="font-size:12px;font-weight:600;display:flex;align-items:center;gap:6px;">
          <i class="fa-solid fa-arrow-trend-up"></i> Recent Progress
        </div>
        <div style="font-size:11px;color:#6E6E6A;margin-top:6px;">Weight</div>
        <div style="display:flex;align-items:baseline;gap:6px;">
          <strong style="font-size:20px;">${m.weight} kg</strong>
          <span style="font-size:11px;font-weight:600;color:#16A34A;">${weightDelta >= 0 ? '↑' : '↓'} ${Math.abs(weightDelta)} kg</span>
        </div>
        <svg viewBox="0 0 140 42" style="width:100%;height:42px;margin-top:4px;">
          <polyline fill="none" stroke="var(--accent-strong)" stroke-width="2.5" stroke-linecap="round" points="${sparkPts}" />
          ${wVals.map((v, i) => {
            const x = 10 + (i / Math.max(1, wVals.length - 1)) * 120;
            const y = 34 - ((v - wMin) / (wMax - wMin || 1)) * 24;
            return `<circle cx="${x}" cy="${y}" r="3.5" fill="#FFFFFF" stroke="var(--accent-strong)" stroke-width="2" />`;
          }).join('')}
        </svg>
      </div>

      <div class="bento-card" onclick="openSheet('coach')" style="cursor:pointer;">
        <div style="font-size:12px;font-weight:600;display:flex;align-items:center;gap:6px;">
          <i class="fa-solid fa-sparkles"></i> AI Coach Insight
        </div>
        <p style="font-size:12px;color:#4B4D49;line-height:1.4;margin:8px 0;">
          ${state.workoutLogs.length > 0
            ? `You've logged ${state.workoutLogs.length} sets total. Keep pushing ${p.phase.toLowerCase()} surplus!`
            : `Start your ${info.label} to unlock real coaching insights.`}
        </p>
        <div style="font-size:11px;font-weight:700;color:#171717;text-align:right;">
          View insight →
        </div>
      </div>
    </div>

    <!-- Quick Actions -->
    <div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <strong style="font-size:14px;">Quick Actions</strong>
        <span style="font-size:12px;color:#6E6E6A;cursor:pointer;" onclick="switchTab('recovery')">See all →</span>
      </div>
      <div class="quick-actions-grid">
        <button class="qa-tile" onclick="editMeasurement('weight','Weight','kg')">
          <i class="fa-solid fa-weight-scale"></i><span>Log Weight</span>
        </button>
        <button class="qa-tile" onclick="openSheet('meal')">
          <i class="fa-solid fa-utensils"></i><span>Log Meal</span>
        </button>
        <button class="qa-tile" onclick="addWater(250)">
          <i class="fa-solid fa-droplet"></i><span>Drink Water</span>
        </button>
        <button class="qa-tile" onclick="triggerCardPhotoUpload('all')">
          <i class="fa-solid fa-camera"></i><span>Add Photo</span>
        </button>
      </div>
    </div>
  `;
}

function renderSettingsTab(area) {
  const uid = localStorage.getItem('mybod_user_id') || 'local';
  const curAv = getMobProfileAvatarUrl();
  area.innerHTML = `
    <div class="tab-head-bar">
      <h2 class="tab-head-title">Settings</h2>
      <div class="ob-wordmark" style="font-size:15px;">MYBOD<span class="ob-wordmark-dot"></span></div>
    </div>

    <div class="studio-card" style="display:flex;align-items:center;gap:14px;padding:14px;">
      <img src="${curAv}" alt="Profile" onclick="openSheet('view_avatar')" style="width:62px;height:62px;border-radius:50%;object-fit:cover;border:2px solid var(--accent-lime);cursor:zoom-in;" />
      <div style="flex:1;">
        <div style="font-weight:700;font-size:14px;">${state.profile.name}</div>
        <div style="font-size:11.5px;color:#6E6E6A;margin:2px 0 8px;">Tap photo to preview • Updates desktop &amp; mobile</div>
        <label class="mini-pill-btn" style="background:var(--accent-lime);color:var(--accent-ink);padding:8px 14px;display:inline-flex;align-items:center;gap:6px;cursor:pointer;">
          <i class="fa-solid fa-camera"></i> Change Photo
          <input type="file" accept="image/*" style="display:none;" onchange="uploadMobileProfilePhoto(this)" />
        </label>
      </div>
    </div>

    <span class="mybod-section-lbl">Personalization</span>
    <div class="mybod-row" onclick="checkAndUpdateApp()">
      <div class="mybod-row-icon" style="background:var(--accent-soft);color:var(--accent-soft-ink);"><i class="fa-solid fa-cloud-arrow-down"></i></div>
      <div class="mybod-row-body">
        <div class="mybod-row-title">Update App In-Place <span id="mob-upd-badge" style="font-size:10px;padding:2px 6px;border-radius:999px;background:var(--accent-lime);color:var(--accent-ink);margin-left:4px;display:none;">NEW</span></div>
        <div class="mybod-row-sub" id="mob-ver-sub">Version ${MYBOD_CLIENT_VERSION} • Instant in-app update (no APK / Play Protect prompts)</div>
      </div>
      <i class="fa-solid fa-chevron-right mybod-row-chev"></i>
    </div>
    <div class="mybod-row" onclick="openSheet('app_notif')">
      <div class="mybod-row-icon"><i class="fa-solid fa-bell"></i></div>
      <div class="mybod-row-body">
        <div class="mybod-row-title">Notifications &amp; Custom Message Sounds</div>
        <div class="mybod-row-sub">Sound: ${mobEscHtml(getMobSoundDisplayName())} • Push &amp; custom MP3/M4A upload</div>
      </div>
      <i class="fa-solid fa-chevron-right mybod-row-chev"></i>
    </div>
    <div class="mybod-row" onclick="openSheet('widget_config')">
      <div class="mybod-row-icon"><i class="fa-solid fa-sliders"></i></div>
      <div class="mybod-row-body">
        <div class="mybod-row-title">Today's Sets Widget Options</div>
        <div class="mybod-row-sub">Customize home widget layout, colors, quick +1 set &amp; stats</div>
      </div>
      <i class="fa-solid fa-chevron-right mybod-row-chev"></i>
    </div>
    <div class="mybod-row" onclick="openSheet('card_images')">
      <div class="mybod-row-icon"><i class="fa-regular fa-images"></i></div>
      <div class="mybod-row-body">
        <div class="mybod-row-title">Configure Card Images</div>
        <div class="mybod-row-sub">Assign your gym photos to specific machine cards</div>
      </div>
      <i class="fa-solid fa-chevron-right mybod-row-chev"></i>
    </div>
    <div class="mybod-row" onclick="startOnboardingOrSetup()">
      <div class="mybod-row-icon"><i class="fa-regular fa-user"></i></div>
      <div class="mybod-row-body">
        <div class="mybod-row-title">Athlete Profile & Blueprint</div>
        <div class="mybod-row-sub">${state.profile.name} • ${state.profile.phase} • Edit 7-step setup</div>
      </div>
      <i class="fa-solid fa-chevron-right mybod-row-chev"></i>
    </div>
    <div class="mybod-row" onclick="switchTab('wrapped')">
      <div class="mybod-row-icon" style="background:var(--accent-soft);color:var(--accent-soft-ink);"><i class="fa-solid fa-trophy"></i></div>
      <div class="mybod-row-body">
        <div class="mybod-row-title">${new Date().getFullYear()} Year-End Wrap Up</div>
        <div class="mybod-row-sub">Gym days, curls, water, steps, skipped leg days &amp; fun facts</div>
      </div>
      <i class="fa-solid fa-chevron-right mybod-row-chev"></i>
    </div>
    <div class="mybod-row" onclick="switchTab('progress')">
      <div class="mybod-row-icon"><i class="fa-regular fa-calendar-check"></i></div>
      <div class="mybod-row-body">
        <div class="mybod-row-title">Gym Attendance Calendar</div>
        <div class="mybod-row-sub">Log attendance, absence reasons (Sick, Weak, Overtime...) &amp; remarks</div>
      </div>
      <i class="fa-solid fa-chevron-right mybod-row-chev"></i>
    </div>
    <div class="mybod-row" onclick="showToast('Open any exercise → tap + Video URL in Form Video')">
      <div class="mybod-row-icon"><i class="fa-solid fa-film"></i></div>
      <div class="mybod-row-body">
        <div class="mybod-row-title">Direct Form Video URLs</div>
        <div class="mybod-row-sub">Direct MP4 links • Cached offline in IndexedDB</div>
      </div>
      <i class="fa-solid fa-chevron-right mybod-row-chev"></i>
    </div>

    ${(state.permissions?.inbox !== false) ? `
    <div class="mybod-row" onclick="openInboxScreen()">
      <div class="mybod-row-icon"><i class="fa-solid fa-comments"></i></div>
      <div class="mybod-row-body">
        <div class="mybod-row-title">Athlete Inbox</div>
        <div class="mybod-row-sub">Message, send photos &amp; videos (DB synced)</div>
      </div>
      <i class="fa-solid fa-chevron-right mybod-row-chev"></i>
    </div>` : ''}

    <span class="mybod-section-lbl">Data &amp; Offline Sync</span>
    <div class="mybod-row" onclick="downloadAllOfflineContent(true)">
      <div class="mybod-row-icon" style="background:var(--accent-soft);color:var(--accent-soft-ink);"><i class="fa-solid fa-download"></i></div>
      <div class="mybod-row-body">
        <div class="mybod-row-title">Full Offline Content Pack</div>
        <div class="mybod-row-sub" id="mob-offline-sub">${_mobOfflinePack.active ? mobEscHtml(_mobOfflinePack.statusText) : (localStorage.getItem('mybod_offline_pack_ver') === OFFLINE_PACK_VER ? 'All app screens, photos, icons &amp; videos ready offline ✓' : 'Tap to download all workouts, photos &amp; videos offline')}</div>
      </div>
      <i class="fa-solid fa-chevron-right mybod-row-chev"></i>
    </div>
    <div class="mybod-row" onclick="flushMobOfflineSync(true)">
      <div class="mybod-row-icon"><i class="fa-solid fa-cloud-arrow-up"></i></div>
      <div class="mybod-row-body">
        <div class="mybod-row-title">Offline Storage &amp; Cloud Sync</div>
        <div class="mybod-row-sub">${localStorage.getItem('mybod_pending_sync_' + uid) ? 'Changes queued offline — will sync automatically when online' : 'All device logs synced with server'}</div>
      </div>
      <i class="fa-solid fa-chevron-right mybod-row-chev"></i>
    </div>
    <div class="mybod-row" onclick="exportBackupJSON()">
      <div class="mybod-row-icon"><i class="fa-solid fa-download"></i></div>
      <div class="mybod-row-body">
        <div class="mybod-row-title">Export JSON Backup</div>
        <div class="mybod-row-sub">Download all measurements, logs, notes & photos</div>
      </div>
      <i class="fa-solid fa-chevron-right mybod-row-chev"></i>
    </div>
    <div class="mybod-row" onclick="document.getElementById('import-uploader').click()">
      <div class="mybod-row-icon"><i class="fa-solid fa-upload"></i></div>
      <div class="mybod-row-body">
        <div class="mybod-row-title">Import Backup</div>
        <div class="mybod-row-sub">Restore from a previously exported JSON file</div>
      </div>
      <i class="fa-solid fa-chevron-right mybod-row-chev"></i>
    </div>

    <div class="mybod-row" onclick="logoutMobileUser()" style="margin-top:14px;">
      <div class="mybod-row-icon" style="background:#FEE2E2;color:#DC2626;"><i class="fa-solid fa-right-from-bracket"></i></div>
      <div class="mybod-row-body">
        <div class="mybod-row-title" style="color:#DC2626;">Logout / Switch User</div>
        <div class="mybod-row-sub">Signed in as ${state.profile.name} (${uid})</div>
      </div>
      <i class="fa-solid fa-chevron-right mybod-row-chev"></i>
    </div>
  `;
}

function getTodayPlanInfo() {
  const now = new Date();
  const dateLabel = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  const dayIdx = now.getDay() === 0 ? 6 : now.getDay() - 1;
  const scheduled = state.schedule[dayIdx] || state.schedule[0];
  const overrideTag = (state.dailyOverrides || {})[todayISO()];
  const activeTag = overrideTag || scheduled.tag;
  const tagMap = {
    Push: 'Chest, Shoulder & Tricep Day',
    Pull: 'Back & Bicep Day',
    Legs: 'Legs, Quads & Hamstring Day',
    Cardio: 'Cardio (Treadmill & Spin Bike)',
    Rest: 'Rest & Recovery Day'
  };
  const todaySets = state.workoutLogs.filter(l => l.date === todayISO()).length;
  return {
    dateLabel,
    scheduledTag: scheduled.tag,
    activeTag,
    isOverwritten: Boolean(overrideTag && overrideTag !== scheduled.tag),
    label: tagMap[activeTag] || scheduled.label || `${activeTag} Day`,
    todaySets
  };
}

function estimateMobLogDurationSec(l) {
  if (!l) return 0;
  if (l.exerciseId === 'treadmill' || l.unit === 'km') return Math.max(60, Number(l.reps || 1) * 60);
  if (l.unit === 'sec') return Math.max(30, Number(l.rawWeight || l.reps * 60 || 60));
  const brk = Number(l.breakSec || 90);
  return 45 + Math.min(240, Math.max(30, brk));
}

function estimateMobLogBurnKcal(l, bodyWeightKg) {
  if (!l) return 0;
  if (l.exerciseId === 'treadmill' || l.unit === 'km') return Math.max(5, Math.round(Number(l.kcal || l.volume || (l.reps || 10) * 8)));
  const bw = Number(bodyWeightKg) > 25 ? Number(bodyWeightKg) : 70;
  if (l.unit === 'sec') {
    const sec = Math.max(30, Number(l.rawWeight || 60));
    const met = l.exerciseId === 'full-stretch' ? 3.0 : 7.2;
    return Math.max(4, Math.round((met * bw * 3.5 / 200) * (sec / 60)));
  }
  const durMin = estimateMobLogDurationSec(l) / 60;
  const volFactor = Math.min(18, Math.round(Number(l.volume || 0) * 0.01));
  return Math.max(6, Math.round((5.2 * bw * 3.5 / 200) * durMin + volFactor));
}

function computeMobWorkoutReport(dayIdxOverride) {
  const bw = Number((state.measurements && state.measurements.weight) || 70);
  const today = todayISO();
  const wLogs = state.workoutLogs || [];
  const routines = state.routines || [];
  const todayLogs = wLogs.filter(l => l.date === today);

  let totalGymSec = 0, totalKcalBurned = 0;
  let todayGymSec = 0, todayKcalBurned = 0;
  const byDate = {};
  wLogs.forEach(l => {
    const sec = estimateMobLogDurationSec(l);
    const kc = estimateMobLogBurnKcal(l, bw);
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

  const curDow = new Date().getDay() === 0 ? 6 : new Date().getDay() - 1;
  const dIdx = dayIdxOverride !== undefined ? dayIdxOverride : curDow;
  const sched = (state.schedule && state.schedule[dIdx]) || (state.schedule && state.schedule[0]) || { tag: 'Push', exerciseIds: [] };
  const activeTag = ((state.dailyOverrides || {})[today] || sched.tag || 'Push').toLowerCase();
  const planned = (sched.exerciseIds || []).map(id => routines.find(r => r.id === id)).filter(Boolean);
  const baseList = planned.length ? planned : routines.filter(r => r.split === activeTag);
  const seen = new Set(baseList.map(r => r.id));
  todayLogs.forEach(l => {
    const ex = routines.find(r => r.id === l.exerciseId || r.title === l.title);
    if (ex && !seen.has(ex.id)) { seen.add(ex.id); baseList.push(ex); }
  });

  let plannedTargetSum = 0, plannedDoneSum = 0;
  const exercisesBreakdown = baseList.map(r => {
    const logsForEx = todayLogs.filter(l => l.exerciseId === r.id || l.title === r.title);
    const isTimed = isTimedExercise(r);
    const targetSets = isTimed ? 1 : Math.max(1, Number(r.targetSets || 3));
    const setsDone = logsForEx.length;
    plannedTargetSum += targetSets;
    plannedDoneSum += Math.min(targetSets, setsDone);
    const pct = Math.min(100, Math.round((setsDone / targetSets) * 100));
    const status = setsDone >= targetSets ? 'done' : (setsDone > 0 ? 'partial' : 'pending');
    const kcalBurned = logsForEx.reduce((s, l) => s + estimateMobLogBurnKcal(l, bw), 0);
    const minSpent = Math.round(logsForEx.reduce((s, l) => s + estimateMobLogDurationSec(l), 0) / 60);
    const routineIdx = routines.findIndex(x => x.id === r.id);
    return { id: r.id, title: r.title, img: getCardImage(r), targetSets, setsDone, pct, status, kcalBurned, minSpent, routineIdx };
  });

  const completionPct = plannedTargetSum > 0 ? Math.min(100, Math.round((plannedDoneSum / plannedTargetSum) * 100)) : (todayLogs.length ? 100 : 0);
  const doneCount = exercisesBreakdown.filter(x => x.status === 'done').length;

  const recent7Gym = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    const cell = byDate[iso] || { sec: 0, kcal: 0, sets: 0 };
    recent7Gym.push({
      date: iso,
      day: d.toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 2),
      min: Math.round(cell.sec / 60),
      kcal: Math.round(cell.kcal),
      sets: cell.sets,
      isToday: i === 0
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
    exercisesBreakdown,
    byId: Object.fromEntries(exercisesBreakdown.map(x => [x.id, x])),
    recent7Gym
  };
}

function stickOrContinueToday() {
  const info = getTodayPlanInfo();
  const splitKey = info.activeTag.toLowerCase();
  if (splitKey === 'rest') {
    showToast('Rest & Recovery Day — log sleep & hydration!');
    switchTab('recovery');
    return;
  }
  const firstIdx = state.routines.findIndex(r => r.split === splitKey);
  if (firstIdx >= 0) openPlayer(firstIdx);
}

function overwriteTodayPlan(newTag) {
  if (!state.dailyOverrides) state.dailyOverrides = {};
  state.dailyOverrides[todayISO()] = newTag;
  saveState();
  closeSheet();
  const splitKey = newTag.toLowerCase();
  if (['push', 'pull', 'legs', 'cardio'].includes(splitKey)) {
    ui.filter = splitKey;
  }
  renderActiveTab();
  showToast(`Today's plan set to ${newTag}`);
}

function getPlanWeekMeta(w) {
  const map = {
    1: { week: 1, name: 'Week 1 • Base Calibration', rule: 'Target RPE 7–7.5 • Lock clean form on every machine' },
    2: { week: 2, name: 'Week 2 • Rep Progression', rule: 'Add +1–2 reps per set at current weight' },
    3: { week: 3, name: 'Week 3 • Load Overload', rule: 'Add +2.5 kg upper / +5 kg lower (-2.5 kg assist)' },
    4: { week: 4, name: 'Week 4 • Peak / Deload', rule: 'Hit top rep PRs or take -15% recovery deload' }
  };
  return map[w] || map[1];
}

function setPlanWeek(w) {
  state.profile.planWeek = Math.max(1, Math.min(4, w));
  saveState();
  renderActiveTab();
  showToast(`Switched to ${getPlanWeekMeta(state.profile.planWeek).name}`);
}

function getProgressiveRecommendation(ex) {
  const week = state.profile.planWeek || 1;
  const logs = state.workoutLogs.filter(l => l.exerciseId === ex.id || l.title === ex.title);
  if (isTimedExercise(ex)) {
    const mins = Math.round((ex.defaultSeconds || 1200) / 60);
    const nextMins = week >= 3 ? mins + 3 : mins + 1;
    return {
      status: 'Timed',
      badge: `${mins}m → ${nextMins}m`,
      note: ex.id === 'treadmill' ? 'Progress incline +1% or speed +0.5 km/h' : 'Extend steady-state conditioning',
      canApply: false
    };
  }
  const lowerCompounds = new Set(['smith-squat', 'leg-press', 'deadlift']);
  const isAssist = ex.id === 'assisted-pullup';
  const stepKg = lowerCompounds.has(ex.id) ? 5 : 2.5;
  const curW = Number(ex.weight || 0);
  const nextW = isAssist ? Math.max(0, curW - 2.5) : +(curW + stepKg).toFixed(1);
  const topReps = Math.min(15, (ex.targetReps || 10) + 2);

  if (!logs.length) {
    return {
      status: 'Start',
      badge: isAssist ? `Hit ${ex.targetReps} reps → -2.5 kg assist` : `Hit ${ex.targetSets}×${topReps} → +${stepKg} kg`,
      nextWeight: nextW,
      nextReps: ex.targetReps,
      note: `W${week}: Log baseline sets to unlock auto-overload`,
      canApply: false
    };
  }

  const lastDate = logs[logs.length - 1].date;
  const lastSession = logs.filter(l => l.date === lastDate);
  const avgReps = lastSession.reduce((a, b) => a + (b.reps || 0), 0) / lastSession.length;
  const avgRpe = lastSession.reduce((a, b) => a + (b.rpe || 8), 0) / lastSession.length;

  if (avgReps >= (ex.targetReps || 10) && avgRpe <= 8.5) {
    return {
      status: 'Overload Ready',
      badge: isAssist ? `-${2.5} kg assist (${nextW} kg)` : `+${stepKg} kg → ${nextW} kg`,
      nextWeight: nextW,
      nextReps: ex.targetReps,
      note: `Last: ${lastSession.length} sets @ ${avgReps.toFixed(0)} reps (RPE ${avgRpe.toFixed(1)})`,
      canApply: true
    };
  }
  return {
    status: 'Build Reps',
    badge: `Aim ${Math.min(15, Math.round(avgReps) + 1)} reps @ ${curW} kg`,
    nextWeight: curW,
    nextReps: Math.min(15, Math.round(avgReps) + 1),
    note: `Last: ${avgReps.toFixed(0)} reps • RPE ${avgRpe.toFixed(1)}`,
    canApply: false
  };
}

function applyProgressiveOverload(exId) {
  const ex = state.routines.find(r => r.id === exId);
  if (!ex) return;
  const rec = getProgressiveRecommendation(ex);
  if (!rec.canApply) return;
  ex.weight = rec.nextWeight;
  if (Array.isArray(ex.setsPlan)) {
    ex.setsPlan.forEach(s => { if (!s.done) s.weight = rec.nextWeight; });
  }
  saveState();
  renderActiveTab();
  showToast(`${ex.title} updated to ${rec.nextWeight} kg`);
}

function renderProgressivePlanCard() {
  const planWeek = state.profile.planWeek || 1;
  const wkMeta = getPlanWeekMeta(planWeek);
  const selIdx = Math.min(6, Math.max(0, ui.selectedDayIdx || 0));
  const dayPlan = state.schedule[selIdx] || state.schedule[0];
  const exList = (dayPlan.exerciseIds || [])
    .map(id => state.routines.find(r => r.id === id))
    .filter(Boolean);

  return `
    <div class="studio-card">
      <div class="sc-header" style="margin-bottom:8px;">
        <div>
          <span class="sc-title">Progressive Plan</span>
          <div style="font-size:11px;color:var(--text-secondary);margin-top:2px;">${wkMeta.name}</div>
        </div>
        <div class="unit-toggle-pill">
          ${[1, 2, 3, 4].map(w => `
            <button class="${planWeek === w ? 'active' : ''}" onclick="setPlanWeek(${w})">W${w}</button>
          `).join('')}
        </div>
      </div>
      <div style="font-size:11px;color:var(--text-secondary);background:var(--bg-muted);padding:7px 10px;border-radius:10px;margin-bottom:10px;">
        <i class="fa-solid fa-arrow-trend-up" style="margin-right:5px;"></i>${wkMeta.rule}
      </div>
      <div class="filter-row" style="padding:0 0 10px 0;">
        ${Array.from({ length: 7 }, (_, offset) => {
          const d = new Date();
          d.setDate(d.getDate() + offset);
          const schedIdx = d.getDay() === 0 ? 6 : d.getDay() - 1;
          const sched = state.schedule[schedIdx] || state.schedule[0];
          const dateTxt = offset === 0 ? 'Today' : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
          const isSel = schedIdx === selIdx;
          return `
            <button class="filter-pill ${isSel ? 'active' : ''}"
                    style="padding:5px 10px;font-size:11px;${isSel ? 'background:var(--accent-lime);color:var(--accent-ink);' : ''}"
                    onclick="ui.selectedDayIdx=${schedIdx};ui.routinesView='date';renderActiveTab()">${sched.day} ${dateTxt} • ${sched.tag}</button>
          `;
        }).join('')}
      </div>
      <div style="font-size:13px;font-weight:600;margin-bottom:8px;">${dayPlan.label}</div>
      <div style="display:flex;flex-direction:column;gap:8px;">
        ${exList.map(ex => {
          const rIdx = state.routines.findIndex(x => x.id === ex.id);
          const rec = getProgressiveRecommendation(ex);
          const curTxt = isTimedExercise(ex) ? ex.duration : `${ex.targetSets}×${ex.targetReps} • ${ex.weight} kg`;
          return `
            <div class="record-row" style="cursor:pointer;padding:10px 12px;" onclick="openPlayer(${rIdx})">
              <div style="min-width:0;flex:1;">
                <div style="font-size:13px;font-weight:600;">${ex.title}</div>
                <div style="font-size:11px;color:var(--text-secondary);">${curTxt} • ${rec.note}</div>
              </div>
              <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
                <span class="sc-badge" style="font-size:10px;${rec.canApply ? 'background:var(--accent-soft);color:var(--accent-soft-ink);font-weight:700;' : ''}">${rec.badge}</span>
                ${rec.canApply ? `<button class="mini-pill-btn" style="padding:4px 9px;font-size:10px;background:var(--accent-lime);color:var(--accent-ink);" onclick="event.stopPropagation();applyProgressiveOverload('${ex.id}')">Apply</button>` : ''}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

function renderRoutinesTab(area) {
  const info = getTodayPlanInfo();
  const selIdx = Math.min(6, Math.max(0, ui.selectedDayIdx || 0));
  const rep = computeMobWorkoutReport(selIdx);
  const isDateView = (ui.routinesView || 'date') === 'date';
  const selPlan = state.schedule[selIdx] || state.schedule[0];
  const dateSuggested = (selPlan.exerciseIds || [])
    .map(id => state.routines.find(r => r.id === id))
    .filter(Boolean);

  const filtered = isDateView
    ? dateSuggested
    : state.routines.filter(r => {
        if (ui.filter === 'all') return true;
        if (ui.filter === 'bodyweight') return r.mode === 'Bodyweight';
        return r.split === ui.filter;
      });

  const filters = [
    ['all', 'All'], ['warmup', 'Warm-Up'], ['push', 'Push'], ['pull', 'Pull'],
    ['legs', 'Legs'], ['cardio', 'Cardio'], ['bodyweight', 'Bodyweight']
  ];

  const headerHtml = `
    <div class="tab-head-bar">
      <h2 class="tab-head-title">Workouts</h2>
      <div style="display:flex;align-items:center;gap:6px;">
        <div class="unit-toggle-pill">
          <button class="${isDateView ? 'active' : ''}" onclick="ui.routinesView='date';renderActiveTab()">Date Plan</button>
          <button class="${!isDateView ? 'active' : ''}" onclick="ui.routinesView='all';ui.filter='all';renderActiveTab()">All Modules (${state.routines.length})</button>
        </div>
        <button class="pill-action-btn" onclick="openSheet('card_images')"><i class="fa-regular fa-images"></i></button>
      </div>
    </div>
    <div class="filter-row" style="padding:0 0 4px 0;">
      ${filters.map(([k, lbl]) => `
        <button class="filter-pill ${!isDateView && ui.filter === k ? 'active' : ''}" onclick="ui.routinesView='all';filterRoutines('${k}', this)">${lbl}</button>
      `).join('')}
    </div>
  `;

  const isDone100 = rep.completionPct >= 100 && rep.totalPlanned > 0;
  const bannerHtml = `
    <div class="studio-card lime" style="padding:16px 18px;">
      <div class="sc-header" style="margin-bottom:6px;">
        <span class="sc-title" style="font-size:13px;text-transform:uppercase;letter-spacing:0.06em;">${info.dateLabel}</span>
        <span class="sc-badge" style="background:${isDone100 ? '#16A34A' : 'rgba(0,0,0,0.12)'};color:${isDone100 ? '#FFFFFF' : 'inherit'};">
          ${isDone100 ? '🏆 100% Complete' : `${rep.completionPct}% Workout Report`}
        </span>
      </div>
      <div style="font-size:20px;font-weight:700;letter-spacing:-0.3px;margin-bottom:4px;">
        ${isDone100 ? `All Workouts Done! 🏆` : `Today is ${info.label}`}
      </div>
      <p style="font-size:12px;opacity:0.88;margin-bottom:8px;">
        ${rep.doneCount}/${rep.totalPlanned} exercises done • <strong>${rep.completionPct}% daily report</strong> • ${rep.todayKcalBurned} kcal burned • ${rep.todayGymMin}m in gym
      </p>
      <div style="height:8px;background:rgba(0,0,0,0.12);border-radius:999px;overflow:hidden;margin-bottom:12px;">
        <div style="height:100%;width:${rep.completionPct}%;background:${isDone100 ? '#16A34A' : '#171717'};border-radius:999px;transition:width .35s ease;"></div>
      </div>
      <div class="pill-btn-row">
        <button class="mini-pill-btn" style="background:#171717;color:#FFF;" onclick="stickOrContinueToday()">
          ${isDone100 ? 'Review Workout →' : (info.todaySets > 0 ? 'Continue Session →' : 'Stick to Plan →')}
        </button>
        <button class="mini-pill-btn" style="background:#FFFFFF;" onclick="openSheet('overwrite_today')">
          Overwrite Today
        </button>
        <button class="mini-pill-btn" style="background:#FFFFFF;" onclick="ui.routinesView='${isDateView ? 'all' : 'date'}';renderActiveTab()">
          ${isDateView ? `All Modules (${state.routines.length})` : 'Date Plan'}
        </button>
      </div>
    </div>
  `;

  const sectionLabel = isDateView
    ? `<div class="sc-header" style="margin:6px 2px 10px;"><span class="sc-title">Daily Exercises • ${rep.completionPct}% Report</span><span class="sc-badge" style="cursor:pointer;" onclick="ui.routinesView='all';ui.filter='all';renderActiveTab()">Access All Modules →</span></div>`
    : `<div class="sc-header" style="margin:6px 2px 10px;"><span class="sc-title">All Exercise Modules (${filtered.length})</span><span class="sc-badge" style="cursor:pointer;" onclick="ui.routinesView='date';renderActiveTab()">← Date Plan</span></div>`;

  area.innerHTML = headerHtml + bannerHtml + (isDateView ? renderProgressivePlanCard() : '') + sectionLabel + filtered.map(r => {
    const idx = state.routines.findIndex(x => x.id === r.id);
    const img = getCardImage(r);
    const loadTxt = r.mode === 'Bodyweight' ? 'Bodyweight' : `${r.mode} • ${r.weight} kg`;
    const logsCount = state.workoutLogs.filter(l => l.exerciseId === r.id).length;
    const exRep = rep.byId[r.id];
    const exStatusTxt = exRep && exRep.setsDone > 0
      ? (exRep.status === 'done' ? `✓ Done (${exRep.pct}%)` : `${exRep.setsDone}/${exRep.targetSets} • ${exRep.pct}%`)
      : '';
    return `
      <div class="workout-photo-card ${ui.compactCards ? 'compact' : ''}" onclick="openPlayer(${idx})">
        <img class="wpc-img" src="${img}" alt="${r.title}" />
        <div class="wpc-gradient"></div>
        <div class="wpc-top">
          <span class="wpc-badge-glass">${r.badge} • ${logsCount} rec</span>
          <span class="wpc-badge-white" style="${exRep && exRep.status === 'done' ? 'background:#16A34A;color:#FFF;' : (exRep && exRep.status === 'partial' ? 'background:#F59E0B;color:#FFF;' : '')}">
            ${exStatusTxt || `<i class="fa-regular fa-clock"></i> ${r.duration}`}
          </span>
        </div>
        <div class="wpc-bottom">
          <div>
            <div class="wpc-sub">${formatTargetLabel(r)} • ${loadTxt}</div>
            <div class="wpc-title">${r.title}</div>
          </div>
          <button class="lime-arrow-btn" onclick="event.stopPropagation(); openPlayer(${idx})">
            <i class="fa-solid fa-arrow-up-right-from-square" style="font-size:14px;"></i>
          </button>
        </div>
      </div>
    `;
  }).join('');
}

function renderLifestyleTab(area) {
  const log = getTodayLog();
  const activeDay = state.schedule[ui.selectedDayIdx];
  const calPct = Math.min(100, Math.round((log.calories / state.profile.dailyCalorieTarget) * 100));
  const waterPct = Math.min(100, Math.round((log.waterMl / state.profile.dailyWaterTargetMl) * 100));

  area.innerHTML = `
    <div class="tab-head-bar">
      <h2 class="tab-head-title">Recovery & Fuel</h2>
      <button class="pill-action-btn" onclick="openSheet('meal')"><i class="fa-solid fa-utensils"></i> + Log Meal</button>
    </div>
    <div class="studio-card">
      <div class="sc-header"><span class="sc-title">PPL Weekly Calendar</span><span class="sc-badge">${activeDay.tag} Day</span></div>
      <div class="calendar-strip">
        ${state.schedule.map((d, i) => `
          <div class="cal-day ${i === ui.selectedDayIdx ? 'active' : ''}" onclick="ui.selectedDayIdx=${i};renderActiveTab()">
            <div class="cal-dname">${d.day}</div><div class="cal-dnum">${i + 1}</div><div class="cal-tag">${d.tag}</div>
          </div>
        `).join('')}
      </div>
      <p style="margin-top:10px;font-size:12px;color:var(--text-secondary);"><strong>Focus:</strong> ${activeDay.detail}</p>
    </div>

    <div class="studio-card ${state.profile.lowProteinMode ? 'lime' : ''}">
      <div class="sc-header" style="margin-bottom:6px;">
        <span class="sc-title">${state.profile.lowProteinMode ? 'Low-Protein Bulking' : 'Daily Nutrition'}</span>
        <span class="sc-badge">${log.calories} / ${state.profile.dailyCalorieTarget} kcal (${calPct}%)</span>
      </div>
      <p style="font-size:12px;margin-bottom:10px;opacity:0.9;">Protein today: <strong>${log.proteinG}g</strong> • Focus on calorie-dense carbs & healthy fats.</p>
      <div class="pill-btn-row">
        <button class="mini-pill-btn" style="background:#FFFFFF;color:#171717;border:1px solid rgba(0,0,0,0.08);" onclick="openSheet('meal')">+ Log Meal</button>
        <button class="mini-pill-btn" style="background:#FFFFFF;color:#171717;border:1px solid rgba(0,0,0,0.08);" onclick="quickAddCalories(400)">+400 kcal Shake</button>
      </div>
    </div>

    <div class="two-col">
      <div class="studio-card">
        <div class="sc-title" style="font-size:13px;color:var(--text-secondary);">Hydration (${waterPct}%)</div>
        <div class="counter-big">${(log.waterMl / 1000).toFixed(2)}<span style="font-size:14px;">L</span></div>
        <div class="pill-btn-row">
          <button class="mini-pill-btn" onclick="addWater(250)">+250ml</button>
          <button class="mini-pill-btn" onclick="addWater(500)">+500ml</button>
        </div>
      </div>

      <div class="studio-card">
        <div class="sc-title" style="font-size:13px;color:var(--text-secondary);">Sleep Hours</div>
        <div class="counter-big">${log.sleepHrs}<span style="font-size:14px;">h</span></div>
        <div class="pill-btn-row">
          <button class="mini-pill-btn" onclick="editSleep()">Log Sleep</button>
          <button class="mini-pill-btn" onclick="adjustSleepHours(0.5)">+0.5h</button>
        </div>
      </div>
    </div>

    <!-- 24/7 Step Counter Card -->
    ${(() => {
      const steps = Number(log.steps || 0);
      const stepPct = Math.min(100, Math.round((steps / 10000) * 100));
      const kmWalked = (steps * 0.00076).toFixed(2);
      const stepKcal = Math.round(steps * 0.04);
      const isLive = isMob247StepsActive();
      return `
        <div class="studio-card">
          <div class="sc-header" style="margin-bottom:6px;">
            <div>
              <span class="sc-title"><i class="fa-solid fa-shoe-prints"></i> 24/7 Step Counter</span>
              <div style="font-size:11px;color:var(--text-secondary);margin-top:2px;">${kmWalked} km • ~${stepKcal} kcal • Goal 10,000</div>
            </div>
            <button class="mini-pill-btn" style="padding:5px 10px;font-size:11px;background:${isLive ? '#ECFDF5' : 'var(--accent-lime)'};color:${isLive ? '#059669' : 'var(--accent-ink)'};" onclick="toggleMob247Steps()">
              ${isLive ? '🟢 24/7 Active' : 'Enable 24/7'}
            </button>
          </div>
          <div style="display:flex;align-items:baseline;justify-content:space-between;margin:4px 0 8px;">
            <strong id="mob-live-steps-count" style="font-size:28px;letter-spacing:-0.6px;">${steps.toLocaleString()}</strong>
            <span style="font-size:12px;font-weight:700;color:var(--accent-strong);">${stepPct}%</span>
          </div>
          <div style="height:8px;background:var(--bg-warm);border-radius:999px;overflow:hidden;margin-bottom:10px;">
            <div style="height:100%;width:${stepPct}%;background:var(--accent-strong);border-radius:999px;"></div>
          </div>
          <div class="pill-btn-row" style="gap:6px;">
            <button class="mini-pill-btn" onclick="addQuickSteps(500)">+500</button>
            <button class="mini-pill-btn" onclick="addQuickSteps(1000)">+1,000</button>
            <button class="mini-pill-btn" onclick="editSteps()">Sync / Edit</button>
          </div>
        </div>
      `;
    })()}

    <div class="two-col">
      <div class="studio-card dark">
        <div class="sc-title" style="font-size:12px;opacity:0.75;">${state.profile.badHabitName}</div>
        <div class="counter-big">${log.badHabits}</div>
        <div class="pill-btn-row">
          <button class="mini-pill-btn" onclick="modDailyCounter('badHabits', 1)">+ Slip</button>
          <button class="mini-pill-btn" onclick="modDailyCounter('badHabits', -1)">- Clean</button>
        </div>
      </div>

      <div class="studio-card">
        <div class="sc-title" style="font-size:12px;color:var(--text-secondary);">Cheat Meals Today</div>
        <div class="counter-big">${log.cheatMeals}</div>
        <div class="pill-btn-row">
          <button class="mini-pill-btn" onclick="modDailyCounter('cheatMeals', 1)">+ Cheat</button>
          <button class="mini-pill-btn" onclick="modDailyCounter('cheatMeals', -1)">- Reset</button>
        </div>
      </div>
    </div>
  `;
}

function setSleepHours(hrs) {
  const l = getTodayLog();
  l.sleepHrs = Math.max(0, Math.min(16, +Number(hrs).toFixed(1)));
  saveState();
  renderActiveTab();
  showToast(`Sleep logged: ${l.sleepHrs}h`);
}

function adjustSleepHours(delta) {
  const l = getTodayLog();
  setSleepHours((Number(l.sleepHrs) || 0) + delta);
}

function getRecentSleepDays(days = 7) {
  const out = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    const hrs = Number((state.dailyLogs[iso] && state.dailyLogs[iso].sleepHrs) || 0);
    out.push({
      iso,
      label: d.toLocaleDateString('en-US', { weekday: 'narrow' }),
      hrs,
      isToday: i === 0
    });
  }
  return out;
}

function renderSleepTrackerCard() {
  const log = getTodayLog();
  const target = state.profile.sleepTargetHrs || 8;
  const days = getRecentSleepDays(7);
  const logged = days.filter(d => d.hrs > 0);
  const avgSleep = logged.length ? +(logged.reduce((a, b) => a + b.hrs, 0) / logged.length).toFixed(1) : 0;
  const statusLbl = log.sleepHrs >= 7.5 ? 'Optimal' : (log.sleepHrs >= 6 ? 'Fair' : (log.sleepHrs > 0 ? 'Low' : 'Not Logged'));
  const statusStyle = log.sleepHrs >= 7.5
    ? 'background:var(--accent-soft);color:var(--accent-soft-ink);font-weight:700;'
    : (log.sleepHrs >= 6 ? 'background:#FEF3C7;color:#92400E;' : '');

  return `
    <div class="studio-card">
      <div class="sc-header" style="margin-bottom:8px;">
        <div>
          <span class="sc-title">Sleep Tracker</span>
          <div style="font-size:11px;color:var(--text-secondary);margin-top:2px;">
            Today: <strong>${log.sleepHrs}h</strong> / ${target}h • 7d Avg: <strong>${avgSleep}h</strong>
          </div>
        </div>
        <span class="sc-badge" style="${statusStyle}">${statusLbl}</span>
      </div>

      <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:6px;align-items:end;height:74px;padding:8px 6px 4px;background:var(--bg-muted);border-radius:12px;margin-bottom:10px;">
        ${days.map(d => {
          const pct = Math.min(100, Math.round((d.hrs / 10) * 100));
          const barH = d.hrs > 0 ? Math.max(10, Math.round((pct / 100) * 44)) : 4;
          const barBg = d.hrs >= 7.5 ? 'var(--accent-strong)' : (d.hrs >= 6 ? '#171717' : (d.hrs > 0 ? '#F97316' : 'rgba(0,0,0,0.12)'));
          const border = d.isToday ? '1.5px solid #171717' : 'none';
          return `
            <div style="display:flex;flex-direction:column;align-items:center;gap:3px;">
              <span style="font-size:9px;color:var(--text-secondary);">${d.hrs > 0 ? d.hrs + 'h' : '—'}</span>
              <div style="width:100%;max-width:22px;height:${barH}px;background:${barBg};border:${border};border-radius:6px;"></div>
              <span style="font-size:10px;font-weight:${d.isToday ? '700' : '500'};">${d.label}</span>
            </div>
          `;
        }).join('')}
      </div>

      <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">
        <div class="pill-btn-row" style="gap:5px;">
          ${[6, 7, 7.5, 8, 9].map(h => `
            <button class="mini-pill-btn" style="padding:5px 9px;font-size:11px;${Number(log.sleepHrs) === h ? 'background:var(--accent-lime);color:var(--accent-ink);' : ''}"
                    onclick="setSleepHours(${h})">${h}h</button>
          `).join('')}
        </div>
        <div class="pill-btn-row" style="gap:5px;">
          <button class="mini-pill-btn" style="padding:5px 9px;font-size:11px;" onclick="adjustSleepHours(-0.5)">-0.5h</button>
          <button class="mini-pill-btn" style="padding:5px 9px;font-size:11px;" onclick="adjustSleepHours(0.5)">+0.5h</button>
          <button class="mini-pill-btn" style="padding:5px 9px;font-size:11px;" onclick="editSleep()"><i class="fa-solid fa-pen"></i></button>
        </div>
      </div>
    </div>
  `;
}

function renderAnalyticsTab(area) {
  const m = state.measurements;
  const totalVol = Math.round(state.workoutLogs.reduce((acc, s) => acc + s.volume, 0));
  const startW = state.measurementHistory.length ? state.measurementHistory[0].weight : m.weight;
  const delta = (m.weight - startW).toFixed(1);

  area.innerHTML = `
    <div class="tab-head-bar">
      <h2 class="tab-head-title">Progress & Physique</h2>
      <div style="display:flex;gap:6px;">
        <button class="pill-action-btn" style="background:var(--accent-lime);color:var(--accent-ink);" onclick="switchTab('wrapped')"><i class="fa-solid fa-sparkles"></i> Wrapped</button>
        <button class="pill-action-btn" onclick="openSheet('report')"><i class="fa-solid fa-file-lines"></i> Report</button>
      </div>
    </div>
    <div class="workout-photo-card compact" onclick="openSheet('card_images')">
      <img class="wpc-img" src="${getCardImage(state.routines[0])}" alt="Physique" />
      <div class="wpc-gradient"></div>
      <div class="wpc-top">
        <span class="wpc-badge-glass">Private Gallery (${state.photos.length})</span>
        <span class="wpc-badge-white"><i class="fa-solid fa-images"></i> Card Images</span>
      </div>
      <div class="wpc-bottom">
        <div>
          <div class="wpc-sub">Goal: ${state.profile.goalWeightKg} kg • Delta: ${delta >= 0 ? '+' : ''}${delta} kg</div>
          <div class="wpc-title">${m.weight} kg • ${state.profile.phase}</div>
        </div>
      </div>
    </div>

    <!-- Muscle Growth vs Fat Loss Real Delta Strip -->
    ${(() => {
      const mu = state.profile.measureUnit || 'cm';
      const first = state.measurementHistory[0] || m;
      const muscleNow = (m.chest || 0) + (m.arms || 0) + (m.thighs || 0);
      const muscleStart = (first.chest || m.chest || 0) + (first.arms || m.arms || 0) + (first.thighs || m.thighs || 0);
      const mDiff = +(fmtMeasure(muscleNow, mu) - fmtMeasure(muscleStart, mu)).toFixed(1);
      const wDiff = +(fmtMeasure(m.waist || 0, mu) - fmtMeasure(first.waist || m.waist || 0, mu)).toFixed(1);
      const wtDiff = +(m.weight - (first.weight || m.weight)).toFixed(1);
      return `
        <div class="stat-4-grid" style="grid-template-columns:repeat(3,1fr);">
          <div class="stat-mini-card" onclick="ui.chartMetric='muscleIndex';renderActiveTab()">
            <span class="stat-mini-lbl">Muscle Growth</span>
            <span class="stat-mini-val" style="color:${mDiff >= 0 ? '#16A34A' : '#171717'};">${mDiff >= 0 ? '+' : ''}${mDiff} ${mu}</span>
            <span class="stat-mini-lbl">Chest+Arms+Thigh</span>
          </div>
          <div class="stat-mini-card" onclick="ui.chartMetric='waist';renderActiveTab()">
            <span class="stat-mini-lbl">Waist (Fat)</span>
            <span class="stat-mini-val" style="color:${wDiff <= 0 ? '#16A34A' : '#F97316'};">${wDiff > 0 ? '+' : ''}${wDiff} ${mu}</span>
            <span class="stat-mini-lbl">${wDiff < 0 ? 'Fat Loss' : (wDiff > 0 ? 'Surplus Gain' : 'Steady')}</span>
          </div>
          <div class="stat-mini-card" onclick="ui.chartMetric='weight';renderActiveTab()">
            <span class="stat-mini-lbl">Volume</span>
            <span class="stat-mini-val">${totalVol} kg</span>
            <span class="stat-mini-lbl">${state.workoutLogs.length} sets • ${wtDiff >= 0 ? '+' : ''}${wtDiff}kg</span>
          </div>
        </div>
      `;
    })()}

    <!-- Gym Attendance Calendar + Absence Reasons & Remarks -->
    ${renderMobAttendanceCard()}

    <!-- Theme-Matched Historical Measurement Graph -->
    ${renderSleepTrackerCard()}
    <div class="studio-card">
      <div class="sc-header" style="margin-bottom:8px;">
        <span class="sc-title">Measurement History</span>
        <span class="sc-badge" style="cursor:pointer;background:var(--accent-lime);color:var(--accent-ink);" onclick="logMeasurementSnapshot()">+ Snapshot</span>
      </div>
      <div class="filter-row" style="padding:0 0 10px 0;">
        ${[
          ['weight', 'Weight'], ['waist', 'Waist'], ['chest', 'Chest'],
          ['shoulders', 'Shoulders'], ['arms', 'Arms'], ['forearms', 'Forearms'],
          ['thighs', 'Thighs'], ['calves', 'Calves'], ['muscleIndex', 'Muscle Sum']
        ].map(([k, lbl]) => `
          <button class="filter-pill ${(ui.chartMetric || 'weight') === k ? 'active' : ''}"
                  style="padding:6px 12px;font-size:11px;${(ui.chartMetric || 'weight') === k ? 'background:var(--accent-lime);color:var(--accent-ink);' : ''}"
                  onclick="ui.chartMetric='${k}';renderActiveTab()">${lbl}</button>
        `).join('')}
      </div>
      ${renderMeasurementHistorySVG(ui.chartMetric || 'weight')}
    </div>

    <div class="studio-card">
      <div class="sc-header">
        <span class="sc-title">Body Measurements</span>
        <div style="display:flex;align-items:center;gap:6px;">
          <div class="unit-toggle-pill">
            <button class="${(state.profile.measureUnit || 'cm') === 'cm' ? 'active' : ''}" onclick="setMeasureUnit('cm')">CM</button>
            <button class="${state.profile.measureUnit === 'in' ? 'active' : ''}" onclick="setMeasureUnit('in')">IN</button>
          </div>
          <span class="sc-badge" style="cursor:pointer;" onclick="logMeasurementSnapshot()">+ Snapshot</span>
        </div>
      </div>
      <div class="metrics-grid">
        ${(() => {
          const mu = state.profile.measureUnit || 'cm';
          const altU = mu === 'cm' ? 'in' : 'cm';
          const items = [
            ['Weight', 'weight', 'kg', false],
            ['Height', 'height', mu, true],
            ['Chest', 'chest', mu, true],
            ['Shoulders', 'shoulders', mu, true],
            ['Arms', 'arms', mu, true],
            ['Forearms', 'forearms', mu, true],
            ['Waist', 'waist', mu, true],
            ['Thighs', 'thighs', mu, true],
            ['Calves', 'calves', mu, true]
          ];
          return items.map(([lbl, key, unit, isLen]) => {
            const cmVal = Number(m[key] || 0);
            const mainVal = isLen ? fmtMeasure(cmVal, mu) : cmVal;
            const subConv = isLen ? `${fmtMeasure(cmVal, altU)} ${altU}` : `${+(cmVal * 2.20462).toFixed(1)} lb`;
            return `
              <div class="metric-box" onclick="editMeasurement('${key}','${lbl}','${unit}')">
                <div>
                  <label>${lbl}</label>
                  <strong>${mainVal} <span style="font-size:11px;font-weight:400;">${unit}</span></strong>
                  <div style="font-size:10px;color:var(--text-secondary);">${subConv}</div>
                </div>
                <div class="metric-edit-dot"><i class="fa-solid fa-pen"></i></div>
              </div>
            `;
          }).join('');
        })()}
      </div>
    </div>
  `;
}

function renderMeasurementHistorySVG(metricKey) {
  const hist = state.measurementHistory;
  if (hist.length < 2) {
    return `<div class="empty-state">Save at least 2 measurement snapshots (tap <strong>+ Snapshot</strong> above) to plot your real ${metricKey} progression.</div>`;
  }
  const mu = state.profile.measureUnit || 'cm';
  const isWeight = metricKey === 'weight';
  const unitLbl = isWeight ? 'kg' : mu;

  const extractVal = (entry) => {
    if (metricKey === 'muscleIndex') {
      const sumCm = (entry.chest || 0) + (entry.arms || 0) + (entry.thighs || 0);
      return fmtMeasure(sumCm, mu);
    }
    const raw = Number(entry[metricKey] ?? state.measurements[metricKey] ?? 0);
    return isWeight ? +raw.toFixed(1) : fmtMeasure(raw, mu);
  };

  const vals = hist.map(extractVal);
  const firstV = vals[0], lastV = vals[vals.length - 1];
  const delta = +(lastV - firstV).toFixed(1);
  const min = Math.min(...vals) - (isWeight ? 1 : 0.8);
  const max = Math.max(...vals) + (isWeight ? 1 : 0.8);
  const w = 320, h = 138;
  const padX = 24, padTop = 22, padBot = 26;

  const coords = vals.map((v, i) => {
    const x = padX + (i / (vals.length - 1)) * (w - padX * 2);
    const y = h - padBot - ((v - min) / (max - min || 1)) * (h - padTop - padBot);
    return { x, y, v, date: hist[i].date ? hist[i].date.slice(5) : `#${i + 1}` };
  });

  const linePts = coords.map(c => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
  const areaPts = `${coords[0].x.toFixed(1)},${h - padBot} ${linePts} ${coords[coords.length - 1].x.toFixed(1)},${h - padBot}`;
  const goodColor = metricKey === 'waist' ? (delta <= 0 ? '#16A34A' : '#F97316') : (delta >= 0 ? '#16A34A' : '#6E6E6A');

  return `
    <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px;">
      <strong style="font-size:20px;">${lastV} ${unitLbl}</strong>
      <span style="font-size:12px;font-weight:700;color:${goodColor};">${delta >= 0 ? '↑ +' : '↓ '}${delta} ${unitLbl} overall</span>
    </div>
    <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:142px;overflow:visible;">
      <defs>
        <linearGradient id="mybodAreaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--accent-strong)" stop-opacity="0.42" />
          <stop offset="100%" stop-color="var(--accent-strong)" stop-opacity="0.02" />
        </linearGradient>
      </defs>
      <line x1="${padX}" y1="${padTop}" x2="${w - padX}" y2="${padTop}" stroke="rgba(23,23,23,0.06)" stroke-dasharray="3 3" />
      <line x1="${padX}" y1="${(padTop + h - padBot) / 2}" x2="${w - padX}" y2="${(padTop + h - padBot) / 2}" stroke="rgba(23,23,23,0.06)" stroke-dasharray="3 3" />
      <line x1="${padX}" y1="${h - padBot}" x2="${w - padX}" y2="${h - padBot}" stroke="rgba(23,23,23,0.1)" />
      <polygon fill="url(#mybodAreaGrad)" points="${areaPts}" />
      <polyline fill="none" stroke="var(--ink)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="${linePts}" />
      ${coords.map((c, idx) => `
        <circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="4.5" fill="#FFFFFF" stroke="var(--accent-strong)" stroke-width="2.5" />
        ${idx === 0 || idx === coords.length - 1 || coords.length <= 5 ? `
          <text x="${c.x.toFixed(1)}" y="${(c.y - 9).toFixed(1)}" text-anchor="middle" font-size="9" font-weight="600" fill="#171717">${c.v}</text>
          <text x="${c.x.toFixed(1)}" y="${h - 8}" text-anchor="middle" font-size="9" fill="#6E6E6A">${c.date}</text>
        ` : ''}
      `).join('')}
    </svg>
  `;
}

// ============================================================================
// 3. LIVE WORKOUT PLAYER + SET/FAILURE CONFIG + EXPERIMENTAL CV POSTURE LOCK
// ============================================================================
function isTimedExercise(ex) {
  return Boolean(ex && (ex.isTimed || ex.split === 'cardio' || ex.split === 'warmup'));
}

function openPlayer(idx) {
  stopTimer();
  ui.player.activeIdx = idx;
  const ex = state.routines[idx];
  if (isTimedExercise(ex)) {
    const secs = ex.defaultSeconds || (ex.id === 'treadmill' ? 1200 : 180);
    ui.player.totalSeconds = secs;
    ui.player.seconds = secs;
    ui.treadmill.distanceKm = 0;
    ui.treadmill.kcal = 0;
    ui.treadmill.elapsedSec = 0;
  }
  goScreen('player-screen');
  syncPlayerUI();
}

function closePlayer() {
  stopTimer();
  stopExperimentalCV();
  goScreen('main-shell');
  renderActiveTab();
}

function calcTreadmillKcalPerSec(speedKmh, inclinePct, weightKg) {
  const v = speedKmh * 16.6667; // m/min
  const g = inclinePct / 100;
  const vo2 = speedKmh < 6.5
    ? 3.5 + 0.1 * v + 1.8 * v * g
    : 3.5 + 0.2 * v + 0.9 * v * g;
  return ((vo2 * weightKg) / 200) / 60;
}

function setTreadmill(field, val) {
  if (field === 'speed') ui.treadmill.speed = Math.max(0.5, Math.min(25, val));
  else ui.treadmill.incline = Math.max(0, Math.min(25, val));
  syncPlayerUI();
}

function adjTreadmill(field, delta) {
  setTreadmill(field, ui.treadmill[field] + delta);
}

function getExerciseMeta(ex) {
  const cues = {
    'chest-press': { cue: 'Keep your back flat and press with controlled movement.', tip: 'Keep your wrists straight and lower the bar to mid-chest.', modLabel: 'Bench Angle', modOpts: ['0°', '15°', '30°', '45°', '60°'] },
    'shoulder-press': { cue: 'Brace your core and press overhead without arching.', tip: 'Keep elbows slightly in front of the torso at the bottom.', modLabel: 'Bench Angle', modOpts: ['75°', '90°', 'Standing'] },
    'lateral-raise': { cue: 'Lead with your elbows and raise arms to shoulder height.', tip: 'Keep a slight bend in elbows and control the descent.', modLabel: 'Style', modOpts: ['Standing', 'Seated', 'Cable'] },
    'front-raise': { cue: 'Raise weights smoothly to eye level without swinging.', tip: 'Keep shoulders depressed and core braced throughout.', modLabel: 'Style', modOpts: ['Alternating', 'Simultaneous', 'Plate / Bar'] },
    'lat-pulldown': { cue: 'Pull the bar down to your upper chest, squeeze your lats.', tip: 'Keep your back straight and pull with your lats, not your arms.', modLabel: 'Grip', modOpts: ['Wide Grip', 'Close Grip', 'Neutral', 'Underhand'] },
    'assisted-pullup': { cue: 'Control the descent and drive elbows toward your hips.', tip: 'Lower counterweight gradually as strength improves.', modLabel: 'Grip', modOpts: ['Wide Grip', 'Neutral', 'Chin-Up'] },
    'cable-row': { cue: 'Pull handle toward your lower ribcage with chest tall.', tip: 'Pause 1 second at peak contraction before extending.', modLabel: 'Grip', modOpts: ['V-Bar', 'Wide Grip', 'Single Arm'] },
    'preacher-curl': { cue: 'Lock upper arms on pad and curl smoothly without swinging.', tip: 'Control the negative for 2–3 seconds for maximum bicep tension.', modLabel: 'Grip', modOpts: ['EZ-Bar', 'Dumbbell', 'Machine'] },
    'bicep-curls': { cue: 'Keep elbows pinned and supinate wrists as you curl up.', tip: 'Avoid swinging your torso; squeeze at the top for 1 second.', modLabel: 'Style', modOpts: ['Alternating', 'Simultaneous', 'Incline'] },
    'hammer-curls': { cue: 'Curl with palms facing inward to target brachialis and forearms.', tip: 'Keep wrists neutral and control the lowering phase.', modLabel: 'Style', modOpts: ['Alternating', 'Simultaneous', 'Cross-Body'] },
    'smith-squat': { cue: 'Sit back into your hips and drive evenly through mid-foot.', tip: 'Keep knees tracking over toes throughout the descent.', modLabel: 'Stance', modOpts: ['Shoulder Width', 'Narrow', 'Wide'] },
    'leg-press': { cue: 'Lower sled until knees reach 90° without lifting lower back.', tip: 'Never lock knees forcefully at the top.', modLabel: 'Foot Pos', modOpts: ['Standard', 'High (Glutes)', 'Low (Quads)'] },
    'leg-extension': { cue: 'Extend knees fully and squeeze quads at the top.', tip: 'Avoid kicking the weight up with momentum.', modLabel: 'Pad Pos', modOpts: ['Standard', 'Toes Out', 'Toes In'] },
    'hamstring-curl': { cue: 'Curl smoothly while keeping hips pressed into the bench.', tip: 'Hold peak squeeze for 1 second before lowering.', modLabel: 'Tempo', modOpts: ['Controlled', '2-1-2', 'Pause'] },
    'pec-deck': { cue: 'Squeeze your chest, bring the handles together.', tip: 'Keep your chest up and squeeze at the end.', modLabel: 'Grip', modOpts: ['Standard', 'High', 'Low', 'Single Arm'] },
    'triceps-pulldown': { cue: 'Lock elbows at your sides and extend rope downward cleanly.', tip: 'Split the rope at the bottom for peak tricep contraction.', modLabel: 'Attachment', modOpts: ['Rope', 'Straight Bar', 'V-Bar', 'Single Arm'] },
    'deadlift': { cue: 'Keep your back straight, lift with power.', tip: 'Keep your back straight and lift using your legs.', modLabel: 'Load Type', modOpts: ['Total Weight', 'Bar 20kg + Plates', 'Sumo Stance'] },
    'full-stretch': { cue: 'Kneel into a 90° lunge, keep torso upright, and gently press hips forward for 30–45s per side.', tip: 'Breathe slowly and relax into each hold — never bounce.', modLabel: 'Stretch Focus', modOpts: ['Hip Flexor Lunge', 'Chest & Shoulders', 'Hamstrings & Lats'] }
  };
  return cues[ex.id] || {
    cue: 'Focus on controlled movement and full range of motion.',
    tip: 'Stay consistent with form and log your real performance.',
    modLabel: 'Focus',
    modOpts: ['Standard', 'Controlled', 'Slow Eccentric']
  };
}

function syncPlayerUI() {
  const ex = state.routines[ui.player.activeIdx];
  const isTM = ex.id === 'treadmill';
  const isTimed = isTimedExercise(ex);
  const isBW = ex.mode === 'Bodyweight';
  const meta = getExerciseMeta(ex);
  const setsPlan = ensureSetsPlan(ex);
  const activeSetIdx = Math.min(ui.activeSetIdx || 0, setsPlan.length - 1);
  ui.activeSetIdx = activeSetIdx;
  const activeSet = setsPlan[activeSetIdx];
  const completedCount = setsPlan.filter(s => s.done).length;

  const splitTitleMap = { push: 'Chest & Push Workout', pull: 'Back & Pull Workout', legs: 'Legs Workout', cardio: 'Cardio Session', warmup: 'Warm-Up & Mobility' };
  document.getElementById('ex-split-label').innerText = splitTitleMap[ex.split] || 'Workout';

  const leftBtn = document.getElementById('ex-bottom-left-btn');
  if (isTimed) {
    leftBtn.innerHTML = '<i class="fa-solid fa-forward-step"></i> <span>Next</span>';
    leftBtn.onclick = nextExercise;
  } else {
    leftBtn.innerHTML = '<i class="fa-solid fa-plus"></i> <span>Add Set</span>';
    leftBtn.onclick = addDynamicSetOnPage;
  }

  const body = document.getElementById('ex-page-body');
  const activeMod = ex.modifier || meta.modOpts[0];
  const activeUnit = activeSet.unit || 'kg';
  const dispWeight = isBW ? 'BW' : (activeUnit === 'lb' ? +(activeSet.weight * 2.20462).toFixed(1) : activeSet.weight);
  const zone = getRepZone(activeSet.reps || 10);

  // Dark Timer Card (Active Timer for Timed/Cardio; Rest Helper for Strength)
  const timerSecs = isTimed ? ui.player.seconds : (ui.player.running ? ui.player.seconds : zone.breakSec);
  const timerTotal = isTimed ? Math.max(1, ui.player.totalSeconds) : zone.breakSec;
  const ringCirc = 163.4;
  const ringOffset = ringCirc * (1 - Math.max(0.06, timerSecs / timerTotal));

  const darkTimerHtml = `
    <div class="ex-dark-timer-card">
      <div class="ex-timer-left">
        <svg width="60" height="60" viewBox="0 0 60 60" style="transform:rotate(-90deg);flex-shrink:0;">
          <circle cx="30" cy="30" r="26" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="5" />
          <circle id="ex-ring-arc" cx="30" cy="30" r="26" fill="none" stroke="var(--accent-strong)" stroke-width="5" stroke-linecap="round"
                  stroke-dasharray="${ringCirc}" stroke-dashoffset="${ringOffset}" />
        </svg>
        <div>
          <div class="ex-timer-digits" id="ex-timer-digits">${formatSec(timerSecs)}</div>
          <div class="ex-timer-lbl">${isTimed ? (ui.player.running ? 'Session Running' : 'Session Timer') : 'Rest Time Guide'}</div>
        </div>
      </div>
      <div class="ex-timer-actions">
        <button class="ex-timer-btn" onclick="toggleTimer()">
          <i class="fa-solid fa-${ui.player.running ? 'pause' : 'play'}"></i> ${ui.player.running ? 'Pause' : (isTimed ? 'Start' : 'Start Rest')}
        </button>
        <button class="ex-timer-btn" onclick="stepTimer(30)"><i class="fa-regular fa-clock"></i> +30s</button>
      </div>
    </div>
  `;

  // Treadmill Console (if Treadmill)
  const tmHtml = isTM ? `
    <div class="ex-summary-4" style="grid-template-columns:1fr 1fr;padding:12px;">
      <div class="ex-sum-cell"><label>Distance</label><strong id="tm-dist-disp">${ui.treadmill.distanceKm.toFixed(2)} km</strong></div>
      <div class="ex-sum-cell"><label>Calories Burned</label><strong id="tm-kcal-disp">${Math.round(ui.treadmill.kcal)} kcal</strong></div>
    </div>
    <div class="ex-config-bar" style="grid-template-columns:1fr;gap:8px;">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <span style="font-size:12px;font-weight:600;">Speed (km/h)</span>
        <div class="ex-stepper-ctrl" style="gap:8px;">
          <button onclick="adjTreadmill('speed', -0.5)">-</button>
          <strong>${ui.treadmill.speed.toFixed(1)}</strong>
          <button onclick="adjTreadmill('speed', 0.5)">+</button>
        </div>
      </div>
      <div class="chip-select-grid">
        ${[1, 3, 6, 9, 12, 25].map(s => `<div class="sel-chip ${ui.treadmill.speed === s ? 'active' : ''}" style="padding:6px 12px;font-size:12px;" onclick="setTreadmill('speed', ${s})">${s}</div>`).join('')}
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:4px;">
        <span style="font-size:12px;font-weight:600;">Incline (0–25)</span>
        <div class="ex-stepper-ctrl" style="gap:8px;">
          <button onclick="adjTreadmill('incline', -1)">-</button>
          <strong>${ui.treadmill.incline}</strong>
          <button onclick="adjTreadmill('incline', 1)">+</button>
        </div>
      </div>
      <div class="chip-select-grid">
        ${[0, 3, 6, 9, 12, 15, 20, 25].map(inc => `<div class="sel-chip ${ui.treadmill.incline === inc ? 'active' : ''}" style="padding:6px 11px;font-size:12px;" onclick="setTreadmill('incline', ${inc})">${inc}</div>`).join('')}
      </div>
    </div>
  ` : '';

  // Timeline Set Log (for Strength Rep/Set exercises)
  const presets = [5, 8, 10, 12, 15];
  const stretchGuideHtml = ex.id === 'full-stretch' ? `
    <div class="ex-set-card active" style="margin-bottom:10px;">
      <div class="ex-set-row-top">
        <strong>How To Do Full Body Stretch</strong>
        <span class="sc-badge" style="background:var(--accent-soft);color:var(--accent-soft-ink);">Hold • Breathe</span>
      </div>
      <div style="font-size:12px;line-height:1.55;color:#171717;display:flex;flex-direction:column;gap:7px;">
        <div><strong>1. Kneeling Hip Flexor Lunge (45s / side):</strong> Place one foot forward at 90°, rest back knee on the floor, hands on hips, torso tall, and gently press hips forward.</div>
        <div><strong>2. Cross-Body Shoulder &amp; Chest Stretch (30s / side):</strong> Pull one arm across your chest, then clasp hands behind your back to open the chest.</div>
        <div><strong>3. Hamstring &amp; Lat Release (45s / side):</strong> Hinge slowly at the hips with a flat back and take 4–5 deep nasal breaths.</div>
      </div>
    </div>
  ` : '';

  const setLogHtml = isTimed ? `
    ${stretchGuideHtml}
    <div class="ex-set-card active">
      <div class="ex-set-row-top">
        <strong>Timed Session Notes</strong>
        <span class="sc-badge">${ex.duration}</span>
      </div>
      <div class="ob-pill-field" style="background:#FFF;">
        <div class="ob-pf-icon"><i class="fa-regular fa-note-sticky"></i></div>
        <div class="ob-pf-content">
          <span class="ob-pf-label">Session Note (Saved to Monthly Report)</span>
          <input class="ob-pf-input" id="timed-note-input" placeholder="e.g., Felt energized, steady pace" />
        </div>
      </div>
    </div>
  ` : `
    <div class="ex-set-head">
      <strong style="font-size:15px;">Set Log</strong>
      <span style="font-size:12px;color:#6E6E6A;font-weight:600;">${completedCount} / ${setsPlan.length} Sets</span>
    </div>
    ${setsPlan.map((st, idx) => {
      const isAct = idx === activeSetIdx;
      const sz = getRepZone(st.reps);
      const stUnit = st.unit || 'kg';
      const stWeightDisp = isBW ? 'BW' : (stUnit === 'lb' ? +(st.weight * 2.20462).toFixed(1) : st.weight);
      const setType = idx === 0 ? 'Warm Up' : (idx === setsPlan.length - 1 && ex.tillFailure ? 'Failure Set' : 'Working Set');
      const goodReps = st.goodReps !== undefined ? st.goodReps : st.reps;
      const poorReps = st.poorReps !== undefined ? st.poorReps : 0;
      const quality = st.quality || 'Good';
      const rpe = st.rpe || 8;

      if (!isAct) {
        return `
          <div class="ex-set-card ${st.done ? 'done' : ''}" onclick="selectSetOnPage(${idx})">
            <div class="ex-set-row-top">
              <div style="display:flex;align-items:center;gap:10px;">
                <div class="ex-set-circle">${st.done ? '<i class="fa-solid fa-check"></i>' : ''}</div>
                <div>
                  <strong style="font-size:14px;">Set ${idx + 1} • ${setType}</strong>
                  <div style="font-size:11px;color:#6E6E6A;">
                    ${stWeightDisp} ${isBW ? '' : stUnit} × <span class="rep-badge" style="background:${sz.color};color:${sz.text};">${st.reps} reps</span> • ${quality} Form
                  </div>
                </div>
              </div>
              <span style="font-size:12px;color:#6E6E6A;">${formatSec(sz.breakSec)} rest <i class="fa-solid fa-chevron-right"></i></span>
            </div>
          </div>
        `;
      }

      return `
        <div class="ex-set-card active">
          <div class="ex-set-row-top">
            <div style="display:flex;align-items:center;gap:10px;">
              <div class="ex-set-circle">${st.done ? '<i class="fa-solid fa-check"></i>' : ''}</div>
              <div>
                <strong style="font-size:14px;">Set ${idx + 1} • ${setType}</strong>
                <div style="font-size:11px;color:#6E6E6A;">${stWeightDisp} ${isBW ? '' : stUnit} × ${st.reps} reps • ${sz.intensityPct}% 1RM</div>
              </div>
            </div>
            <div class="unit-toggle-pill" onclick="event.stopPropagation()">
              <button class="${stUnit === 'kg' ? 'active' : ''}" onclick="setPageSetUnit(${idx}, 'kg')">KG</button>
              <button class="${stUnit === 'lb' ? 'active' : ''}" onclick="setPageSetUnit(${idx}, 'lb')">LB</button>
            </div>
          </div>

          <div class="ex-inner-grid-3" onclick="event.stopPropagation()">
            <div>
              <label style="font-size:10px;color:#6E6E6A;display:block;">Weight (${stUnit})</label>
              <input type="number" step="0.5" value="${stWeightDisp}" ${isBW ? 'disabled' : ''}
                     style="width:100%;border:none;font-family:inherit;font-size:15px;font-weight:700;outline:none;background:transparent;"
                     onchange="setPageSetField(${idx}, 'weight', this.value)" />
            </div>
            <div>
              <label style="font-size:10px;color:#6E6E6A;display:block;">Total Reps</label>
              <input type="number" min="1" max="100" value="${st.reps}"
                     style="width:100%;border:none;font-family:inherit;font-size:15px;font-weight:700;outline:none;background:transparent;"
                     onchange="setPageSetReps(${idx}, this.value)" />
            </div>
            <div>
              <label style="font-size:10px;color:#6E6E6A;display:block;">${meta.modLabel}</label>
              <select class="ex-cfg-select" onchange="setPageModifier(this.value)">
                ${meta.modOpts.map(o => `<option value="${o}" ${o === activeMod ? 'selected' : ''}>${o}</option>`).join('')}
              </select>
            </div>
          </div>

          <!-- Color-Marked Rep Quick Pills (5, 8, 10, 12, 15) -->
          <div class="rep-color-grid" onclick="event.stopPropagation()">
            ${presets.map(rp => {
              const pz = getRepZone(rp);
              return `<button class="rep-color-pill ${st.reps === rp ? 'active' : ''}" style="background:${pz.color};color:${pz.text};padding:7px 2px;font-size:12px;" onclick="setPageSetReps(${idx}, ${rp})">${rp}</button>`;
            }).join('')}
          </div>

          <!-- Good Form Reps / Poor Form Reps -->
          <div class="ex-inner-grid-2" onclick="event.stopPropagation()">
            <div class="ex-stepper-box">
              <label>Good Form Reps</label>
              <div class="ex-stepper-ctrl">
                <button onclick="adjPageFormReps(${idx}, 'goodReps', -1)">-</button>
                <strong>${goodReps}</strong>
                <button onclick="adjPageFormReps(${idx}, 'goodReps', 1)">+</button>
              </div>
            </div>
            <div class="ex-stepper-box">
              <label>Poor Form Reps</label>
              <div class="ex-stepper-ctrl">
                <button onclick="adjPageFormReps(${idx}, 'poorReps', -1)">-</button>
                <strong>${poorReps}</strong>
                <button onclick="adjPageFormReps(${idx}, 'poorReps', 1)">+</button>
              </div>
            </div>
          </div>

          <!-- Form Quality + RPE + Notes -->
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;" onclick="event.stopPropagation()">
            <div>
              <span style="font-size:10px;color:#6E6E6A;display:block;margin-bottom:3px;">Form Quality</span>
              <div class="ex-quality-pills">
                ${['Good', 'OK', 'Bad'].map(q => `<button class="ex-q-pill ${quality === q ? 'active' : ''}" onclick="setPageSetField(${idx}, 'quality', '${q}')">${q}</button>`).join('')}
              </div>
            </div>
            <div>
              <span style="font-size:10px;color:#6E6E6A;display:block;margin-bottom:3px;">RPE</span>
              <select class="ex-cfg-select" style="background:#FFF;padding:5px 10px;border-radius:999px;border:1px solid rgba(23,23,23,0.08);" onchange="setPageSetField(${idx}, 'rpe', this.value)">
                ${[6, 7, 8, 9, 10].map(r => `<option value="${r}" ${Number(rpe) === r ? 'selected' : ''}>${r} / 10</option>`).join('')}
              </select>
            </div>
          </div>

          <div class="ob-pill-field" style="background:#FFF;padding:8px 12px;border-radius:14px;" onclick="event.stopPropagation()">
            <i class="fa-regular fa-note-sticky" style="color:#6E6E6A;"></i>
            <input class="ob-pf-input" style="font-size:13px;" value="${st.note || ''}" placeholder="Add notes (optional)..."
                   onchange="setPageSetField(${idx}, 'note', this.value)" />
          </div>

          <button class="ex-btn-primary" style="height:42px;font-size:13px;" onclick="event.stopPropagation();recordPageSet(${idx})">
            <span class="ex-check-circle"><i class="fa-solid fa-check"></i></span>
            <span>${st.done ? `Update Set ${idx + 1}` : `Log Set ${idx + 1} (${zone.intensityPct}% • ${formatSec(zone.breakSec)} rest)`}</span>
          </button>
        </div>
      `;
    }).join('')}
  `;

  const equipModes3 = ex.modes.slice(0, 3);
  const activeRpe = activeSet.rpe || 8;

  body.innerHTML = `
    <div class="ex-hero">
      <div>
        <span class="ex-badge-lime">Current Exercise</span>
        <h1 class="ex-title-lg">${ex.title}</h1>
        <p class="ex-subtitle">${meta.cue}</p>
      </div>
      <img class="ex-hero-img" src="${getCardImage(ex)}" alt="${ex.title}" />
    </div>

    <!-- Row 3: 3-Column Equipment Variant Selector -->
    <div class="ex-equip-3col">
      ${equipModes3.map(m => `
        <button class="ex-equip-pill ${m === ex.mode ? 'active' : ''}" onclick="setActiveEquip('${m}')">
          <i class="fa-solid fa-dumbbell"></i>
          <div>
            <strong>${m}</strong>
            <span>${ex.title.split(' ')[0]}</span>
          </div>
        </button>
      `).join('')}
    </div>

    <!-- Row 4: Weight | kg/lbs Toggle | Seat Height / Bench Angle / Grip -->
    <div class="ex-row-3col">
      <div class="ex-mini-box">
        <i class="fa-solid fa-weight-hanging"></i>
        <div style="flex:1;min-width:0;">
          <label>Weight</label>
          <input type="number" step="0.5" value="${isBW ? 0 : dispWeight}" ${isBW ? 'disabled' : ''}
                 style="width:100%;border:none;font-family:inherit;font-size:14px;font-weight:700;background:transparent;outline:none;"
                 onchange="setPageSetField(${activeSetIdx}, 'weight', this.value)" />
        </div>
      </div>

      <div class="ex-mini-box" style="justify-content:center;padding:6px;">
        <div class="unit-toggle-pill">
          <button class="${activeUnit === 'kg' ? 'active' : ''}" onclick="setPageSetUnit(${activeSetIdx}, 'kg')">kg</button>
          <button class="${activeUnit === 'lb' ? 'active' : ''}" onclick="setPageSetUnit(${activeSetIdx}, 'lb')">lbs</button>
        </div>
      </div>

      <div class="ex-mini-box">
        <i class="fa-solid fa-sliders"></i>
        <div style="flex:1;min-width:0;">
          <label>${meta.modLabel}</label>
          <select class="ex-cfg-select" onchange="setPageModifier(this.value)">
            ${meta.modOpts.map(o => `<option value="${o}" ${o === activeMod ? 'selected' : ''}>${o}</option>`).join('')}
          </select>
        </div>
      </div>
    </div>

    <!-- Row 5: Sets | Reps | RPE -->
    <div class="ex-row-3col">
      <div class="ex-mini-box">
        <i class="fa-solid fa-layer-group"></i>
        <div style="flex:1;">
          <label>Sets</label>
          <strong style="font-size:15px;">${setsPlan.length}</strong>
        </div>
      </div>

      <div class="ex-mini-box">
        <i class="fa-solid fa-repeat"></i>
        <div style="flex:1;">
          <label>${isTimed ? 'Duration' : 'Reps'}</label>
          ${isTimed
            ? `<strong style="font-size:14px;">${ex.duration.split(' ')[0]}</strong>`
            : `<select class="ex-cfg-select" onchange="setPageSetReps(${activeSetIdx}, this.value)">
                ${[5, 6, 8, 10, 12, 15, 20].map(rp => `<option value="${rp}" ${Number(activeSet.reps) === rp ? 'selected' : ''}>${rp}</option>`).join('')}
              </select>`}
        </div>
      </div>

      <div class="ex-mini-box">
        <i class="fa-solid fa-fire"></i>
        <div style="flex:1;">
          <label>RPE</label>
          <select class="ex-cfg-select" onchange="setPageSetField(${activeSetIdx}, 'rpe', this.value)">
            ${[6, 7, 8, 9, 10].map(r => `<option value="${r}" ${Number(activeRpe) === r ? 'selected' : ''}>${r} / 10</option>`).join('')}
          </select>
        </div>
      </div>
    </div>

    <!-- Row 6: Tip Banner -->
    <div class="ex-tip-pill">
      <i class="fa-regular fa-lightbulb"></i>
      <span style="flex:1;"><strong>Tip:</strong> ${meta.tip}</span>
      <i class="fa-solid fa-chevron-right" style="font-size:11px;opacity:0.5;"></i>
    </div>

    ${renderVideoTutorialCard(ex)}
    ${darkTimerHtml}
    ${tmHtml}
    ${setLogHtml}
  `;
}

// ============================================================================
// DIRECT FORM VIDEO URLS (OFFLINE INDEXEDDB CACHE)
// ============================================================================
function setExerciseVideoUrl(exId) {
  const ex = state.routines.find(r => r.id === exId);
  if (!ex) return;
  if (!state.videoUrls) state.videoUrls = {};
  const modeKey = `${ex.id}:${ex.mode}`;
  const current = state.videoUrls[modeKey] || state.videoUrls[ex.id] || (getDirectVideosForExercise(ex)?.[0] || '');
  const url = prompt(`Direct MP4 Video URL for ${ex.title} (${ex.mode}):`, current);
  if (url === null) return;
  const trimmed = url.trim();
  if (trimmed) {
    state.videoUrls[modeKey] = trimmed;
    showToast('Direct video URL saved');
  } else {
    delete state.videoUrls[modeKey];
    showToast('Custom video URL cleared');
  }
  saveState();
  syncPlayerUI();
}

// IndexedDB local video database for storing downloaded MP4 blobs offline
function openVideoDB() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) return reject(new Error('No IDB'));
    const req = indexedDB.open('MYBOD_VideoDB', 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('videos')) db.createObjectStore('videos');
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function getVideoBlobFromDB(key) {
  try {
    const db = await openVideoDB();
    return await new Promise((resolve) => {
      const tx = db.transaction('videos', 'readonly');
      const req = tx.objectStore('videos').get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  } catch { return null; }
}

async function saveVideoBlobToDB(key, blob) {
  try {
    const db = await openVideoDB();
    return await new Promise((resolve) => {
      const tx = db.transaction('videos', 'readwrite');
      tx.objectStore('videos').put(blob, key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    });
  } catch { return false; }
}

const MOB_MW_CDN = 'https://media.musclewiki.com/media/uploads/videos/branded/';
function normalizeMobVideoUrl(u) {
  if (!u || typeof u !== 'string') return '';
  return u.replace(/^https?:\/\/(?:www\.)?musclewiki\.com\/api-next\/videos\//i, MOB_MW_CDN);
}

async function ensureBlobLoadedForAngle(exId, mode, angleIdx, remoteUrl) {
  if (!ui.mwBlobUrls) ui.mwBlobUrls = {};
  const key = `${exId}_${mode}_v2_a${angleIdx}`;
  if (ui.mwBlobUrls[key]) return;

  // 1. Check IndexedDB first (ignore any corrupted/non-video cached blobs)
  const existingBlob = await getVideoBlobFromDB(key);
  if (existingBlob && existingBlob.size > 4000 && (!existingBlob.type || existingBlob.type.startsWith('video/'))) {
    ui.mwBlobUrls[key] = URL.createObjectURL(existingBlob);
    const active = state.routines[ui.player.activeIdx];
    if (active && active.id === exId && active.mode === mode) {
      const vEl = document.getElementById('tut-video-el');
      const badgeEl = document.getElementById('tut-video-badge');
      if (vEl && !vEl.src.startsWith('blob:')) {
        vEl.src = ui.mwBlobUrls[key];
        vEl.play().catch(() => {});
      }
      if (badgeEl) { badgeEl.textContent = 'Saved Offline ✓'; badgeEl.style.background = '#ECF8B4'; badgeEl.style.color = '#171717'; }
    }
    return;
  }

  // 2. Download verified MP4 and store in IndexedDB database
  if (!remoteUrl) return;
  try {
    const resp = await fetch(remoteUrl);
    if (!resp.ok) return;
    const blob = await resp.blob();
    if (!blob || blob.size < 4000 || (blob.type && !blob.type.startsWith('video/'))) return;
    await saveVideoBlobToDB(key, blob);
    ui.mwBlobUrls[key] = URL.createObjectURL(blob);
    const badgeEl = document.getElementById('tut-video-badge');
    if (badgeEl) { badgeEl.textContent = 'Saved Offline ✓'; badgeEl.style.background = '#ECF8B4'; badgeEl.style.color = '#171717'; }
  } catch { /* stream directly via <video src> */ }
}

function onMobTutVideoError(el, fallbackUrl) {
  if (!el) return;
  const fixed = normalizeMobVideoUrl(fallbackUrl || '');
  if (fixed && el.src !== fixed && !el.dataset.retried) {
    el.dataset.retried = '1';
    el.src = fixed;
    el.load();
    el.play().catch(() => {});
  }
}

// Direct MuscleWiki CDN MP4 video links (200 OK CORS-enabled per exercise & equipment mode)
const DIRECT_TUTORIAL_VIDEOS = {
  'chest-press:Smith': [MOB_MW_CDN + 'male-Smithmachine-bench-press-side.mp4'],
  'chest-press:Machine': [MOB_MW_CDN + 'male-Smithmachine-bench-press-side.mp4'],
  'chest-press:Dumbbell': [MOB_MW_CDN + 'male-dumbbell-bench-press-side_rqe1iTe.mp4'],
  'chest-press': [MOB_MW_CDN + 'male-Smithmachine-bench-press-side.mp4'],
  'shoulder-press': [MOB_MW_CDN + 'male-Dumbbells-dumbbell-overhead-press-front.mp4'],
  'lateral-raise': [MOB_MW_CDN + 'male-Dumbbells-dumbbell-lateral-raise-front.mp4'],
  'front-raise': [MOB_MW_CDN + 'male-Dumbbells-dumbbell-front-raise-side.mp4'],
  'pec-deck': [MOB_MW_CDN + 'male-Machine-machine-pec-fly-side.mp4'],
  'triceps-pulldown': [MOB_MW_CDN + 'male-Cables-cable-push-down-side.mp4'],
  'lat-pulldown': [MOB_MW_CDN + 'male-machine-pulldown-side.mp4'],
  'assisted-pullup': [MOB_MW_CDN + 'male-Machine-machine-assisted-pull-up-side.mp4'],
  'cable-row': [MOB_MW_CDN + 'male-machine-seated-cable-row-side.mp4'],
  'preacher-curl': [MOB_MW_CDN + 'male-Machine-machine-standing-plate-loaded-preacher-curl-side.mp4'],
  'bicep-curls': [MOB_MW_CDN + 'male-Dumbbells-dumbbell-curl-side.mp4'],
  'bicep-curls:Barbell': [MOB_MW_CDN + 'male-Barbell-ez-bar-curl-side.mp4'],
  'bicep-curls:Reverse': [MOB_MW_CDN + 'male-Barbell-ez-bar-reverse-curl-side.mp4'],
  'hammer-curls': [MOB_MW_CDN + 'male-Dumbbells-dumbbell-hammer-curl-front.mp4'],
  'deadlift': [MOB_MW_CDN + 'male-Smithmachine-staggered-deadlift-side.mp4'],
  'smith-squat': [MOB_MW_CDN + 'male-Smithmachine-squat-side.mp4'],
  'smith-squat:Dumbbell': [MOB_MW_CDN + 'male-dumbbell-goblet-squat-front.mp4'],
  'leg-press': [MOB_MW_CDN + 'male-Machine-machine-leg-press-front.mp4'],
  'leg-extension': [MOB_MW_CDN + 'male-machine-leg-extension-front.mp4'],
  'hamstring-curl': [MOB_MW_CDN + 'male-machine-hamstring-curl-side.mp4'],
  'jumping-jacks': [MOB_MW_CDN + 'male-Cardio-cardio-jumping-jacks-front.mp4'],
  'spin-bike': [MOB_MW_CDN + 'male-Cardio-stationary-bike-side.mp4']
};

const DIRECT_TUTORIAL_VIDEOS_FEMALE = {
  'chest-press:Smith': [MOB_MW_CDN + 'female-Smithmachine-bench-press-side.mp4'],
  'chest-press:Machine': [MOB_MW_CDN + 'female-Smithmachine-bench-press-side.mp4'],
  'chest-press:Dumbbell': [MOB_MW_CDN + 'female-dumbbell-bench-press-side_5wGWrBA.mp4'],
  'chest-press': [MOB_MW_CDN + 'female-Smithmachine-bench-press-side.mp4'],
  'shoulder-press': [MOB_MW_CDN + 'female-Dumbbells-dumbbell-overhead-press-side.mp4'],
  'lateral-raise': [MOB_MW_CDN + 'female-Dumbbells-dumbbell-lateral-raise-front.mp4'],
  'front-raise': [MOB_MW_CDN + 'female-Dumbbells-dumbbell-front-raise-side.mp4'],
  'pec-deck': [MOB_MW_CDN + 'female-Machine-machine-pec-fly-side.mp4'],
  'triceps-pulldown': [MOB_MW_CDN + 'female-Cables-cable-push-down-front.mp4'],
  'lat-pulldown': [MOB_MW_CDN + 'female-machine-pulldown-side.mp4'],
  'assisted-pullup': [MOB_MW_CDN + 'female-Machine-machine-assisted-pull-up-front.mp4'],
  'cable-row': [MOB_MW_CDN + 'female-machine-seated-cable-row-front.mp4'],
  'preacher-curl': [MOB_MW_CDN + 'female-Machine-machine-standing-plate-loaded-preacher-curl-side.mp4'],
  'bicep-curls': [MOB_MW_CDN + 'female-Dumbbells-dumbbell-curl-side.mp4'],
  'bicep-curls:Barbell': [MOB_MW_CDN + 'female-Barbell-ez-bar-curl-side.mp4'],
  'bicep-curls:Reverse': [MOB_MW_CDN + 'female-Barbell-ez-bar-reverse-curl-side.mp4'],
  'hammer-curls': [MOB_MW_CDN + 'female-Dumbbells-dumbbell-hammer-curl-side.mp4'],
  'deadlift': [MOB_MW_CDN + 'female-Smithmachine-staggered-deadlift-side.mp4'],
  'smith-squat': [MOB_MW_CDN + 'female-Smithmachine-squat-side.mp4'],
  'smith-squat:Dumbbell': [MOB_MW_CDN + 'female-dumbbell-goblet-squat-side.mp4'],
  'leg-press': [MOB_MW_CDN + 'female-Machine-machine-leg-press-front.mp4'],
  'leg-extension': [MOB_MW_CDN + 'female-machine-leg-extension-side.mp4'],
  'hamstring-curl': [MOB_MW_CDN + 'female-machine-hamstring-curl-front.mp4'],
  'jumping-jacks': [MOB_MW_CDN + 'female-Cardio-cardio-jumping-jacks-front.mp4'],
  'spin-bike': [MOB_MW_CDN + 'female-Cardio-stationary-bike-side.mp4']
};

function getDirectVideosForExercise(ex) {
  const custom = state.videoUrls || {};
  if (custom[`${ex.id}:${ex.mode}`]) return [normalizeMobVideoUrl(custom[`${ex.id}:${ex.mode}`])];
  if (custom[ex.id]) return [normalizeMobVideoUrl(custom[ex.id])];
  if (ex.modeVideos && ex.modeVideos[ex.mode]) return [normalizeMobVideoUrl(ex.modeVideos[ex.mode])];
  if (ex.videoUrl) return [normalizeMobVideoUrl(ex.videoUrl)];
  const isFemale = (localStorage.getItem('mybod_user_id') === 'momo') || (state.profile && state.profile.gender === 'female');
  const map = isFemale ? DIRECT_TUTORIAL_VIDEOS_FEMALE : DIRECT_TUTORIAL_VIDEOS;
  return map[`${ex.id}:${ex.mode}`] || map[ex.id] || null;
}

function renderVideoTutorialCard(ex) {
  const directVids = getDirectVideosForExercise(ex);
  const isMuted = ui.mwMuted !== false;
  const isPaused = Boolean(ui.mwPaused);
  const angleIdx = directVids?.length ? Math.min(ui.mwAngleIdx || 0, directVids.length - 1) : 0;
  const blobKey = `${ex.id}_${ex.mode}_v2_a${angleIdx}`;
  const localBlobUrl = ui.mwBlobUrls ? ui.mwBlobUrls[blobKey] : null;
  const remoteUrl = directVids?.length ? directVids[angleIdx] : '';
  const playSrc = localBlobUrl || remoteUrl;

  if (remoteUrl && !localBlobUrl) {
    setTimeout(() => ensureBlobLoadedForAngle(ex.id, ex.mode, angleIdx, remoteUrl), 25);
  }

  if (playSrc && !isPaused) {
    setTimeout(() => {
      const vid = document.getElementById('tut-video-el');
      if (vid && vid.paused) vid.play().catch(() => {});
    }, 80);
  }

  return `
    <div class="studio-card" style="padding:12px 14px;">
      <div class="sc-header" style="margin-bottom:8px;">
        <div style="display:flex;align-items:center;gap:6px;">
          <span class="sc-title" style="font-size:13px;"><i class="fa-solid fa-circle-play"></i> Form Video</span>
          <span id="tut-video-badge" class="sc-badge" style="font-size:10px;padding:2px 8px;${localBlobUrl ? 'background:#ECF8B4;color:#171717;' : ''}">
            ${localBlobUrl ? 'Saved Offline ✓' : (playSrc ? 'HD Ready' : 'No Video URL')}
          </span>
        </div>
        <div style="display:flex;gap:4px;align-items:center;">
          ${directVids?.length > 1
            ? directVids.slice(0, 2).map((_, i) => `
                <button class="ex-q-pill ${i === angleIdx ? 'active' : ''}" style="padding:3px 9px;" onclick="setTutAngle(${i})">Angle ${i + 1}</button>
              `).join('')
            : ''}
          <button class="ex-q-pill" style="padding:3px 9px;" onclick="setExerciseVideoUrl('${ex.id}')">
            <i class="fa-solid fa-link"></i> ${playSrc ? 'Edit URL' : '+ Video URL'}
          </button>
        </div>
      </div>

      <div style="position:relative;border-radius:14px;overflow:hidden;background:#141517;min-height:145px;display:flex;align-items:center;justify-content:center;">
        ${playSrc ? `
          <video id="tut-video-el" src="${playSrc}" ${isPaused ? '' : 'autoplay'} ${isMuted ? 'muted' : ''} controls loop playsinline preload="metadata"
                 onerror="onMobTutVideoError(this, '${remoteUrl.replace(/'/g, '')}')"
                 style="width:100%;max-height:220px;object-fit:contain;background:#141517;display:block;"></video>
          <div style="position:absolute;top:8px;right:8px;display:flex;gap:6px;z-index:2;">
            <button class="ex-nav-icon" style="width:32px;height:32px;background:rgba(20,21,23,0.75);color:#FFF;border:none;" onclick="toggleTutPlay()" title="Play / Pause">
              <i class="fa-solid fa-${isPaused ? 'play' : 'pause'}" id="tut-play-ico"></i>
            </button>
            <button class="ex-nav-icon" style="width:32px;height:32px;background:rgba(20,21,23,0.75);color:#FFF;border:none;" onclick="toggleTutMute()" title="Mute / Unmute">
              <i class="fa-solid fa-${isMuted ? 'volume-xmark' : 'volume-high'}" id="tut-mute-ico"></i>
            </button>
          </div>
        ` : `
          <div style="text-align:center;color:rgba(255,255,255,0.72);font-size:12px;padding:18px;cursor:pointer;" onclick="setExerciseVideoUrl('${ex.id}')">
            <i class="fa-solid fa-video" style="font-size:20px;color:#DFF553;margin-bottom:6px;display:block;"></i>
            No direct video URL set for ${ex.title} (${ex.mode}).<br>
            <span style="color:#DFF553;font-weight:600;">Tap to paste MP4 URL</span>
          </div>
        `}
      </div>
    </div>
  `;
}

function toggleTutPlay() {
  const v = document.getElementById('tut-video-el');
  const ico = document.getElementById('tut-play-ico');
  if (!v) return;
  if (v.paused) {
    v.play();
    ui.mwPaused = false;
    if (ico) ico.className = 'fa-solid fa-pause';
  } else {
    v.pause();
    ui.mwPaused = true;
    if (ico) ico.className = 'fa-solid fa-play';
  }
}

function toggleTutMute() {
  const v = document.getElementById('tut-video-el');
  const ico = document.getElementById('tut-mute-ico');
  if (!v) return;
  v.muted = !v.muted;
  ui.mwMuted = v.muted;
  if (ico) ico.className = `fa-solid fa-${v.muted ? 'volume-xmark' : 'volume-high'}`;
}

function setTutAngle(i) {
  ui.mwAngleIdx = i;
  ui.mwPaused = false;
  syncPlayerUI();
}

function selectSetOnPage(idx) {
  ui.activeSetIdx = idx;
  syncPlayerUI();
}

function addDynamicSetOnPage() {
  const ex = state.routines[ui.player.activeIdx];
  const plan = ensureSetsPlan(ex);
  const last = plan[plan.length - 1] || { weight: ex.weight, unit: 'kg', reps: ex.targetReps || 10 };
  plan.push({ weight: last.weight, unit: last.unit || 'kg', reps: last.reps, note: '', done: false });
  ex.targetSets = plan.length;
  ui.activeSetIdx = plan.length - 1;
  saveState();
  syncPlayerUI();
}

function setPageModifier(val) {
  state.routines[ui.player.activeIdx].modifier = val;
  saveState();
  syncPlayerUI();
}

function setPageSetUnit(idx, unit) {
  const plan = ensureSetsPlan(state.routines[ui.player.activeIdx]);
  plan[idx].unit = unit;
  saveState();
  syncPlayerUI();
}

function setPageSetReps(idx, rpVal) {
  const plan = ensureSetsPlan(state.routines[ui.player.activeIdx]);
  const rp = Math.max(1, parseInt(rpVal, 10) || 10);
  ui.activeSetIdx = idx;
  plan[idx].reps = rp;
  if (plan[idx].goodReps === undefined || plan[idx].goodReps > rp) plan[idx].goodReps = rp;
  saveState();
  syncPlayerUI();
}

function setPageSetField(idx, field, val) {
  const plan = ensureSetsPlan(state.routines[ui.player.activeIdx]);
  if (field === 'weight') {
    const num = Math.max(0, parseFloat(val) || 0);
    plan[idx].weight = plan[idx].unit === 'lb' ? +(num * 0.453592).toFixed(1) : num;
  } else {
    plan[idx][field] = val;
  }
  saveState();
  if (field === 'quality') syncPlayerUI();
}

function adjPageFormReps(idx, field, delta) {
  const plan = ensureSetsPlan(state.routines[ui.player.activeIdx]);
  const st = plan[idx];
  const cur = st[field] !== undefined ? st[field] : (field === 'goodReps' ? st.reps : 0);
  st[field] = Math.max(0, Math.min(st.reps, cur + delta));
  saveState();
  syncPlayerUI();
}

function recordPageSet(idx) {
  const ex = state.routines[ui.player.activeIdx];
  const plan = ensureSetsPlan(ex);
  const st = plan[idx];
  st.done = true;
  const unit = st.unit || 'kg';
  const rawW = ex.mode === 'Bodyweight' ? state.measurements.weight : (unit === 'lb' ? +(st.weight * 2.20462).toFixed(1) : st.weight);
  logCompletedSet(st.reps, rawW, unit, st.note || `${st.quality || 'Good'} form • RPE ${st.rpe || 8}`);
  if (idx + 1 < plan.length) ui.activeSetIdx = idx + 1;
  syncPlayerUI();
}

function completeExercisePage() {
  const ex = state.routines[ui.player.activeIdx];
  if (isTimedExercise(ex)) {
    if (ex.id === 'treadmill') {
      openSheet('log_set');
      return;
    }
    const note = document.getElementById('timed-note-input')?.value?.trim() || '';
    const elapsed = Math.max(1, ui.player.totalSeconds - ui.player.seconds);
    state.workoutLogs.push({
      id: Date.now(),
      date: todayISO(),
      exerciseId: ex.id,
      title: ex.title,
      mode: ex.mode,
      rawWeight: elapsed,
      unit: 'sec',
      weight: 0,
      reps: Math.round(elapsed / 60) || 1,
      intensityPct: 65,
      breakSec: 60,
      repColor: '#DFF553',
      repText: '#171717',
      note: note || `${formatSec(elapsed)} completed`,
      volume: 0
    });
    saveState();
    showToast(`${ex.title} completed!`);
  }
  closePlayer();
}

function setActiveEquip(mode) {
  state.routines[ui.player.activeIdx].mode = mode;
  saveState();
  syncPlayerUI();
}

function cycleActiveEquipment() {
  const ex = state.routines[ui.player.activeIdx];
  ex.mode = ex.modes[(ex.modes.indexOf(ex.mode) + 1) % ex.modes.length];
  if (ex.modeWeights && ex.modeWeights[ex.mode] !== undefined) {
    ex.weight = ex.modeWeights[ex.mode];
    if (Array.isArray(ex.setsPlan)) {
      ex.setsPlan.forEach(s => { if (!s.done) s.weight = ex.weight; });
    }
  }
  saveState();
  syncPlayerUI();
}

function adjustActiveWeight(delta) {
  const ex = state.routines[ui.player.activeIdx];
  if (ex.mode === 'Bodyweight') return;
  ex.weight = Math.max(2.5, ex.weight + delta);
  saveState();
  syncPlayerUI();
}

function getRepZone(reps) {
  const r = Math.max(1, parseInt(reps, 10) || 10);
  if (r <= 5)  return { color: '#EF4444', text: '#FFFFFF', label: 'Max Strength', intensityPct: 87, breakSec: 180 };
  if (r <= 8)  return { color: '#F97316', text: '#FFFFFF', label: 'Strength-Mass', intensityPct: 80, breakSec: 120 };
  if (r <= 10) return { color: '#DFF553', text: '#171717', label: 'Hypertrophy', intensityPct: 75, breakSec: 90 };
  if (r <= 12) return { color: '#38BDF8', text: '#171717', label: 'Metabolic', intensityPct: 70, breakSec: 75 };
  if (r <= 15) return { color: '#A855F7', text: '#FFFFFF', label: 'Endurance / Pump', intensityPct: 65, breakSec: 60 };
  const dynPct = Math.max(45, Math.round(100 / (1 + r / 30)));
  return { color: '#6E6E6A', text: '#FFFFFF', label: 'High-Rep Burn', intensityPct: dynPct, breakSec: 45 };
}

function formatSec(sec) {
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
}

function logCompletedSet(overrideReps, overrideWeight, overrideUnit = 'kg', overrideNote = '') {
  const ex = state.routines[ui.player.activeIdx];
  const reps = Math.max(1, parseInt(overrideReps, 10) || ex.targetReps || 10);
  const unit = overrideUnit === 'lb' ? 'lb' : 'kg';
  const rawWeight = overrideWeight !== undefined
    ? Math.max(0, parseFloat(overrideWeight) || 0)
    : (ex.mode === 'Bodyweight' ? state.measurements.weight : ex.weight);
  const weightKg = unit === 'lb' ? +(rawWeight * 0.453592).toFixed(1) : rawWeight;
  const zone = getRepZone(reps);

  state.workoutLogs.push({
    id: Date.now(),
    date: todayISO(),
    exerciseId: ex.id,
    title: ex.title,
    mode: ex.mode,
    rawWeight,
    unit,
    weight: weightKg,
    reps,
    tillFailure: ex.tillFailure,
    intensityPct: zone.intensityPct,
    breakSec: zone.breakSec,
    repColor: zone.color,
    repText: zone.text,
    zoneLabel: zone.label,
    note: (overrideNote || '').trim(),
    volume: weightKg * reps
  });

  saveState();
  syncPlayerUI();
  showToast(`${reps} reps (${zone.intensityPct}%) • Rest ${formatSec(zone.breakSec)}`);
}

function nextExercise() {
  openPlayer((ui.player.activeIdx + 1) % state.routines.length);
}

function updateTimerDisplay() {
  const ex = state.routines[ui.player.activeIdx];
  const isTimed = isTimedExercise(ex);
  const digits = document.getElementById('ex-timer-digits');
  const arc = document.getElementById('ex-ring-arc');
  if (!digits || !arc) return;
  const ringCirc = 163.4;

  const s = ui.player.seconds;
  digits.innerText = formatSec(s);
  const prog = s / Math.max(1, ui.player.totalSeconds);
  arc.style.strokeDashoffset = ringCirc * (1 - Math.max(0.06, prog));

  if (ex && ex.id === 'treadmill') {
    const d = document.getElementById('tm-dist-disp');
    const k = document.getElementById('tm-kcal-disp');
    if (d) d.innerText = `${ui.treadmill.distanceKm.toFixed(2)} km`;
    if (k) k.innerText = `${Math.round(ui.treadmill.kcal)} kcal`;
  }
}

function toggleTimer() {
  const ex = state.routines[ui.player.activeIdx];
  const isTimed = isTimedExercise(ex);
  if (ui.player.running) {
    stopTimer();
    syncPlayerUI();
    return;
  }
  if (!isTimed) {
    const plan = ensureSetsPlan(ex);
    const st = plan[ui.activeSetIdx || 0];
    const restSec = getRepZone(st ? st.reps : 10).breakSec;
    ui.player.totalSeconds = restSec;
    ui.player.seconds = restSec;
  }
  ui.player.running = true;
  syncPlayerUI();
  ui.player.timerId = setInterval(() => {
    if (ui.player.seconds > 0) {
      ui.player.seconds--;
      if (ex && ex.id === 'treadmill') {
        ui.treadmill.elapsedSec++;
        ui.treadmill.distanceKm += ui.treadmill.speed / 3600;
        ui.treadmill.kcal += calcTreadmillKcalPerSec(ui.treadmill.speed, ui.treadmill.incline, state.measurements.weight);
      }
      updateTimerDisplay();
    } else {
      stopTimer();
      syncPlayerUI();
      showToast(isTimed ? 'Timed Session Complete' : 'Rest Complete');
    }
  }, 1000);
}

function stopTimer() {
  ui.player.running = false;
  clearInterval(ui.player.timerId);
}

function stepTimer(delta) {
  const ex = state.routines[ui.player.activeIdx];
  const maxSec = ex?.id === 'treadmill' ? 5400 : 600;
  if (!isTimedExercise(ex) && !ui.player.running) {
    const plan = ensureSetsPlan(ex);
    const st = plan[ui.activeSetIdx || 0];
    ui.player.totalSeconds = getRepZone(st ? st.reps : 10).breakSec;
    ui.player.seconds = ui.player.totalSeconds;
  }
  ui.player.seconds = Math.max(0, Math.min(maxSec, ui.player.seconds + delta));
  updateTimerDisplay();
}

// ============================================================================
// EXPERIMENTAL CV POSTURE-LOCKING REP COUNTER
// ============================================================================
async function toggleExperimentalCV() {
  if (ui.cv.active) {
    stopExperimentalCV();
    return;
  }
  const stage = document.getElementById('cv-stage-box');
  const video = document.getElementById('cv-video');
  const btn = document.getElementById('cv-toggle-btn');

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 480, height: 360 }, audio: false });
    ui.cv.stream = stream;
    ui.cv.active = true;
    ui.cv.reps = 0;
    ui.cv.phase = 'READY';
    ui.cv.locked = false;
    ui.cv.minY = null;
    ui.cv.maxY = null;

    stage.style.display = 'block';
    video.srcObject = stream;
    await video.play();
    btn.classList.add('active');
    btn.innerHTML = '<i class="fa-solid fa-stop"></i>';
    document.getElementById('cv-rep-count').innerText = '0 reps';
    document.getElementById('cv-lock-status').innerText = 'LOCKING POSTURE...';

    if (window.Pose && !ui.cv.pose) {
      ui.cv.pose = new window.Pose({ locateFile: f => `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${f}` });
      ui.cv.pose.setOptions({ modelComplexity: 0, smoothLandmarks: true, minDetectionConfidence: 0.55, minTrackingConfidence: 0.55 });
      ui.cv.pose.onResults(onMediaPipeResults);
    }

    runCVLoop();
  } catch {
    showToast('Camera permission denied or unavailable');
  }
}

function stopExperimentalCV() {
  if (!ui.cv.active) return;
  const counted = ui.cv.reps;
  ui.cv.active = false;
  cancelAnimationFrame(ui.cv.rafId);
  if (ui.cv.stream) ui.cv.stream.getTracks().forEach(t => t.stop());
  ui.cv.stream = null;

  const stage = document.getElementById('cv-stage-box');
  if (stage) stage.style.display = 'none';
  const btn = document.getElementById('cv-toggle-btn');
  if (btn) {
    btn.classList.remove('active');
    btn.innerHTML = '<i class="fa-solid fa-video"></i>';
  }

  if (counted > 0 && confirm(`CV counted ${counted} reps. Log this set to your record?`)) {
    logCompletedSet(counted);
  }
}

async function runCVLoop() {
  if (!ui.cv.active) return;
  const video = document.getElementById('cv-video');
  const canvas = document.getElementById('cv-canvas');
  if (video.readyState >= 2) {
    canvas.width = video.videoWidth || 320;
    canvas.height = video.videoHeight || 240;
    if (ui.cv.pose) {
      try { await ui.cv.pose.send({ image: video }); }
      catch { runOpticalPostureFallback(video, canvas); }
    } else {
      runOpticalPostureFallback(video, canvas);
    }
  }
  ui.cv.rafId = requestAnimationFrame(runCVLoop);
}

function calcAngle(a, b, c) {
  const rad = Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x);
  let deg = Math.abs((rad * 180) / Math.PI);
  if (deg > 180) deg = 360 - deg;
  return deg;
}

function onMediaPipeResults(results) {
  if (!ui.cv.active) return;
  const canvas = document.getElementById('cv-canvas');
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const lm = results.poseLandmarks;
  if (!lm) {
    ui.cv.locked = false;
    document.getElementById('cv-lock-status').innerText = 'ALIGN IN FRAME';
    return;
  }

  // Lock onto upper/lower body landmarks (shoulder 11, elbow 13, wrist 15)
  const sh = lm[11], el = lm[13], wr = lm[15];
  if (sh.visibility > 0.5 && el.visibility > 0.5 && wr.visibility > 0.5) {
    ui.cv.locked = true;
    const angle = calcAngle(sh, el, wr);
    if (angle < 92 && ui.cv.phase !== 'DOWN') {
      ui.cv.phase = 'DOWN';
    } else if (angle > 152 && ui.cv.phase === 'DOWN') {
      ui.cv.phase = 'READY';
      ui.cv.reps++;
      document.getElementById('cv-rep-count').innerText = `${ui.cv.reps} reps`;
    }
    document.getElementById('cv-lock-status').innerText = `LOCKED • ${Math.round(angle)}° (${ui.cv.phase})`;

    // Draw Lime Posture Skeleton
    ctx.strokeStyle = '#DFF553';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(sh.x * canvas.width, sh.y * canvas.height);
    ctx.lineTo(el.x * canvas.width, el.y * canvas.height);
    ctx.lineTo(wr.x * canvas.width, wr.y * canvas.height);
    ctx.stroke();
    [sh, el, wr].forEach(pt => {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(pt.x * canvas.width, pt.y * canvas.height, 6, 0, Math.PI * 2);
      ctx.fill();
    });
  }
}

function runOpticalPostureFallback(video, canvas) {
  const ctx = canvas.getContext('2d');
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
  const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Track vertical luminance centroid in center posture box
  let sumY = 0, weight = 0;
  const xStart = Math.floor(canvas.width * 0.25), xEnd = Math.floor(canvas.width * 0.75);
  for (let y = 10; y < canvas.height - 10; y += 6) {
    for (let x = xStart; x < xEnd; x += 6) {
      const idx = (y * canvas.width + x) * 4;
      const lum = frame.data[idx] * 0.3 + frame.data[idx + 1] * 0.59 + frame.data[idx + 2] * 0.11;
      if (lum > 95) { sumY += y; weight++; }
    }
  }
  if (weight > 20) {
    const cy = sumY / weight;
    ui.cv.minY = ui.cv.minY === null ? cy : Math.min(ui.cv.minY, cy);
    ui.cv.maxY = ui.cv.maxY === null ? cy : Math.max(ui.cv.maxY, cy);
    const span = ui.cv.maxY - ui.cv.minY;
    if (span > 16) {
      const norm = (cy - ui.cv.minY) / span;
      if (norm > 0.72 && ui.cv.phase !== 'DOWN') ui.cv.phase = 'DOWN';
      else if (norm < 0.28 && ui.cv.phase === 'DOWN') {
        ui.cv.phase = 'READY';
        ui.cv.reps++;
        document.getElementById('cv-rep-count').innerText = `${ui.cv.reps} reps`;
      }
    }
    document.getElementById('cv-lock-status').innerText = `POSTURE LOCKED (${ui.cv.phase})`;
    ctx.strokeStyle = '#DFF553';
    ctx.lineWidth = 2;
    ctx.strokeRect(xStart, 20, xEnd - xStart, canvas.height - 40);
    ctx.fillStyle = '#DFF553';
    ctx.beginPath();
    ctx.arc(canvas.width / 2, cy, 8, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ============================================================================
// 4. LIFESTYLE, MEASUREMENTS & SHEETS (SETTINGS, CARD IMAGES, CONFIG, RECORDS)
// ============================================================================
function addWater(ml) { getTodayLog().waterMl += ml; saveState(); renderActiveTab(); showToast(`+${ml}ml logged`); }
function quickAddCalories(kcal) { const l = getTodayLog(); l.calories += kcal; l.proteinG += 18; saveState(); renderActiveTab(); showToast(`+${kcal} kcal`); }
function modDailyCounter(f, d) { const l = getTodayLog(); l[f] = Math.max(0, l[f] + d); saveState(); renderActiveTab(); }
function editSleep() { const l = getTodayLog(); const h = prompt('Hours slept:', l.sleepHrs || '7.5'); if (h !== null && !isNaN(parseFloat(h))) { l.sleepHrs = Math.max(0, parseFloat(h)); saveState(); renderActiveTab(); } }
function editSteps() { const l = getTodayLog(); const s = prompt('Steps today:', l.steps || '6500'); if (s !== null && !isNaN(parseInt(s, 10))) { l.steps = Math.max(0, parseInt(s, 10)); saveState(); renderActiveTab(); } }
function fmtMeasure(cmVal, unit) {
  return unit === 'in' ? +(Number(cmVal) / 2.54).toFixed(1) : +Number(cmVal).toFixed(1);
}
function setMeasureUnit(unit) {
  state.profile.measureUnit = unit;
  saveState();
  renderActiveTab();
}
function editMeasurement(k, lbl, u) {
  const isLen = k !== 'weight';
  const mu = isLen ? (state.profile.measureUnit || 'cm') : 'kg';
  const currentDisp = isLen ? fmtMeasure(state.measurements[k], mu) : state.measurements[k];
  const v = prompt(`Update ${lbl} (${mu}):`, currentDisp);
  if (v !== null && !isNaN(parseFloat(v))) {
    const num = parseFloat(v);
    state.measurements[k] = (isLen && mu === 'in') ? +(num * 2.54).toFixed(1) : +num.toFixed(1);
    saveState();
    renderActiveTab();
  }
}
function logMeasurementSnapshot() { state.measurementHistory.push({ date: todayISO(), ...state.measurements }); saveState(); renderActiveTab(); showToast('Snapshot saved'); }

function openSheet(type) {
  const c = document.getElementById('sheet-content');

  if (type === 'inbox') {
    closeSheet();
    openInboxScreen();
    return;
  }

  if (type === 'overwrite_today') {
    const info = getTodayPlanInfo();
    const opts = [
      ['Pull', 'Back & Bicep Day (Lat Pulldown, Assisted Pull-Up, Cable Row, Preacher Curl)'],
      ['Push', 'Chest, Shoulder & Tricep Day (Smith Chest Press, Shoulder Press)'],
      ['Legs', 'Legs & Quads Day (Smith Squat, Leg Press, Leg Ext, Hamstring Curl)'],
      ['Cardio', 'Cardio & Conditioning (Treadmill & Spin Bike)'],
      ['Rest', 'Rest & Recovery Day']
    ];
    c.innerHTML = `
      <div class="sc-header"><span class="sc-title">Overwrite Today (${info.dateLabel})</span><span class="sc-badge">Scheduled: ${info.scheduledTag}</span></div>
      ${opts.map(([tag, desc]) => `
        <div class="record-row" onclick="overwriteTodayPlan('${tag}')" style="cursor:pointer;${info.activeTag === tag ? 'border-color:var(--accent-lime);background:var(--accent-lime);color:var(--accent-ink);' : ''}">
          <div><strong>${tag} Day</strong><div style="font-size:11px;opacity:0.75;">${desc}</div></div>
          <span class="sc-badge">${info.activeTag === tag ? 'Active' : 'Select'}</span>
        </div>
      `).join('')}
    `;
  } else if (type === 'settings') {
    c.innerHTML = `
      <div class="sheet-head-block">
        <div>
          <h3 class="sheet-title-lg">Settings & Privacy</h3>
          <p class="sheet-sub">${state.profile.name} • Local-First Single-Athlete System</p>
        </div>
        <div class="ob-wordmark" style="font-size:15px;">MYBOD<span class="ob-wordmark-dot"></span></div>
      </div>

      <span class="mybod-section-lbl">Personalization</span>
      <div class="mybod-row" onclick="openSheet('card_images')">
        <div class="mybod-row-icon"><i class="fa-regular fa-images"></i></div>
        <div class="mybod-row-body">
          <div class="mybod-row-title">Configure Card Images</div>
          <div class="mybod-row-sub">Assign your gym photos to specific workout cards</div>
        </div>
        <i class="fa-solid fa-chevron-right mybod-row-chev"></i>
      </div>
      <div class="mybod-row" onclick="closeSheet();startOnboardingOrSetup()">
        <div class="mybod-row-icon"><i class="fa-regular fa-user"></i></div>
        <div class="mybod-row-body">
          <div class="mybod-row-title">Athlete Profile & Blueprint</div>
          <div class="mybod-row-sub">Update phase, targets, habits, and equipment</div>
        </div>
        <i class="fa-solid fa-chevron-right mybod-row-chev"></i>
      </div>

      <div class="mybod-row" onclick="openInboxScreen()">
      <div class="mybod-row-icon"><i class="fa-solid fa-comments"></i></div>
      <div class="mybod-row-body">
        <div class="mybod-row-title">Athlete Inbox</div>
        <div class="mybod-row-sub">Message, send photos &amp; videos (DB synced)</div>
      </div>
      <i class="fa-solid fa-chevron-right mybod-row-chev"></i>
    </div>
    <div class="mybod-row" onclick="logoutMobileUser()">
      <div class="mybod-row-icon" style="background:#FEE2E2;color:#DC2626;"><i class="fa-solid fa-right-from-bracket"></i></div>
      <div class="mybod-row-body">
        <div class="mybod-row-title" style="color:#DC2626;">Logout / Switch User</div>
        <div class="mybod-row-sub">Signed in as ${state.profile.name} (${localStorage.getItem('mybod_user_id') || 'local'})</div>
      </div>
      <i class="fa-solid fa-chevron-right mybod-row-chev"></i>
    </div>

    <span class="mybod-section-lbl">Data & Backup</span>
      <div class="mybod-row" onclick="exportBackupJSON()">
        <div class="mybod-row-icon"><i class="fa-solid fa-download"></i></div>
        <div class="mybod-row-body">
          <div class="mybod-row-title">Export JSON Backup</div>
          <div class="mybod-row-sub">Download all measurements, logs, and photos</div>
        </div>
        <i class="fa-solid fa-chevron-right mybod-row-chev"></i>
      </div>
      <div class="mybod-row" onclick="document.getElementById('import-uploader').click()">
        <div class="mybod-row-icon"><i class="fa-solid fa-upload"></i></div>
        <div class="mybod-row-body">
          <div class="mybod-row-title">Import Backup</div>
          <div class="mybod-row-sub">Restore from a previously exported JSON file</div>
        </div>
        <i class="fa-solid fa-chevron-right mybod-row-chev"></i>
      </div>

      <div class="mybod-row" onclick="logoutMobileUser()" style="margin-top:10px;">
        <div class="mybod-row-icon" style="background:#FEE2E2;color:#DC2626;"><i class="fa-solid fa-right-from-bracket"></i></div>
        <div class="mybod-row-body">
          <div class="mybod-row-title" style="color:#DC2626;">Logout / Switch User</div>
          <div class="mybod-row-sub">Offline data stays safely synced</div>
        </div>
        <i class="fa-solid fa-chevron-right mybod-row-chev"></i>
      </div>
    `;
  } else if (type === 'view_avatar') {
    const curAv = getMobProfileAvatarUrl();
    c.innerHTML = `
      <div class="sheet-title">${mobEscHtml(state.profile.name)}'s Profile Photo</div>
      <div style="text-align:center;margin:10px 0 14px;">
        <img src="${curAv}" alt="${mobEscHtml(state.profile.name)}" style="width:100%;max-height:55vh;object-fit:contain;border-radius:18px;background:var(--bg-warm);" />
      </div>
      <label class="mini-pill-btn" style="width:100%;padding:12px;background:var(--accent-lime);color:var(--accent-ink);display:flex;align-items:center;justify-content:center;gap:8px;cursor:pointer;">
        <i class="fa-solid fa-camera"></i> Update Profile Photo
        <input type="file" accept="image/*" style="display:none;" onchange="closeSheet();uploadMobileProfilePhoto(this)" />
      </label>
    `;
  } else if (type === 'card_images') {
    c.innerHTML = `
      <div class="sheet-head-block">
        <div>
          <h3 class="sheet-title-lg">Card Images</h3>
          <p class="sheet-sub">Tap any machine card to upload your own gym photo</p>
        </div>
        <span class="sc-badge" style="cursor:pointer;" onclick="state.cardImages={};saveState();openSheet('card_images');renderActiveTab();showToast('Reset to defaults')">Reset All</span>
      </div>
      <div class="mybod-row" onclick="triggerCardPhotoUpload('all')">
        <div class="mybod-row-icon"><i class="fa-solid fa-camera"></i></div>
        <div class="mybod-row-body">
          <div class="mybod-row-title">Global Default Photo</div>
          <div class="mybod-row-sub">${state.cardImages.all ? 'Custom cover active' : 'Applies to cards without a specific photo'}</div>
        </div>
        <span class="sc-badge">Upload</span>
      </div>
      ${state.routines.map(r => `
        <div class="mybod-row" onclick="triggerCardPhotoUpload('${r.id}')">
          <img src="${getCardImage(r)}" style="width:42px;height:42px;border-radius:12px;object-fit:cover;flex-shrink:0;" />
          <div class="mybod-row-body">
            <div class="mybod-row-title">${r.title}</div>
            <div class="mybod-row-sub">${state.cardImages[r.id] ? 'Custom gym pic set' : 'Using machine default'}</div>
          </div>
          <span class="sc-badge">Change</span>
        </div>
      `).join('')}
    `;
  } else if (type === 'ex_config') {
    const ex = state.routines[ui.player.activeIdx];
    c.innerHTML = `
      <div class="sheet-head-block">
        <div>
          <h3 class="sheet-title-lg">${ex.title}</h3>
          <p class="sheet-sub">Configure target sets, reps, or Till Failure</p>
        </div>
      </div>
      <div class="ob-pill-field">
        <div class="ob-pf-icon"><i class="fa-solid fa-layer-group"></i></div>
        <div class="ob-pf-content">
          <span class="ob-pf-label">Target Sets</span>
          <input class="ob-pf-input" type="number" id="cfg-sets" value="${ex.targetSets}" min="1" max="12" />
        </div>
      </div>
      <div class="ob-pill-field" style="${ex.tillFailure ? 'opacity:0.45;' : ''}">
        <div class="ob-pf-icon"><i class="fa-solid fa-repeat"></i></div>
        <div class="ob-pf-content">
          <span class="ob-pf-label">Target Reps</span>
          <input class="ob-pf-input" type="number" id="cfg-reps" value="${ex.targetReps}" min="1" max="50" ${ex.tillFailure ? 'disabled' : ''} />
        </div>
      </div>
      <div class="chip-select-grid" style="margin:4px 0;">
        <div class="sel-chip ${!ex.tillFailure ? 'active' : ''}" onclick="state.routines[${ui.player.activeIdx}].tillFailure=false;openSheet('ex_config')">Fixed Reps</div>
        <div class="sel-chip ${ex.tillFailure ? 'active' : ''}" onclick="state.routines[${ui.player.activeIdx}].tillFailure=true;openSheet('ex_config')">Till Failure (AMRAP)</div>
      </div>
      <button class="ob-continue-btn" onclick="saveExerciseConfig()">Save Configuration <i class="fa-solid fa-check"></i></button>
    `;
  } else if (type === 'log_set') {
    const ex = state.routines[ui.player.activeIdx];
    if (ex.id === 'treadmill') {
      const mins = Math.max(1, Math.round(ui.treadmill.elapsedSec / 60) || ex.targetReps || 20);
      const estKm = ui.treadmill.elapsedSec > 10 ? ui.treadmill.distanceKm : (ui.treadmill.speed * (mins / 60));
      const estKcal = ui.treadmill.elapsedSec > 10 ? ui.treadmill.kcal : (calcTreadmillKcalPerSec(ui.treadmill.speed, ui.treadmill.incline, state.measurements.weight) * mins * 60);
      c.innerHTML = `
        <div class="sheet-head-block">
          <div>
            <h3 class="sheet-title-lg">Treadmill — Log Run</h3>
            <p class="sheet-sub">Speed ${ui.treadmill.speed} km/h • Incline ${ui.treadmill.incline} (0-25)</p>
          </div>
        </div>
        <div class="two-col">
          <div class="ob-pill-field"><div class="ob-pf-content"><span class="ob-pf-label">Duration (min)</span><input class="ob-pf-input" type="number" id="tm-log-min" value="${mins}" oninput="updateTreadmillLogPreview()" /></div></div>
          <div class="ob-pill-field"><div class="ob-pf-content"><span class="ob-pf-label">Speed (km/h)</span><input class="ob-pf-input" type="number" step="0.5" id="tm-log-spd" value="${ui.treadmill.speed}" oninput="updateTreadmillLogPreview()" /></div></div>
        </div>
        <div class="ob-pill-field"><div class="ob-pf-content"><span class="ob-pf-label">Incline Level (0–25)</span><input class="ob-pf-input" type="number" min="0" max="25" id="tm-log-inc" value="${ui.treadmill.incline}" oninput="updateTreadmillLogPreview()" /></div></div>
        <div class="studio-card lime" id="tm-log-preview">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <strong>${estKm.toFixed(2)} km</strong>
            <strong>${Math.round(estKcal)} kcal burned</strong>
          </div>
        </div>
        <div class="ob-pill-field">
          <div class="ob-pf-icon"><i class="fa-regular fa-note-sticky"></i></div>
          <div class="ob-pf-content"><span class="ob-pf-label">Run Note</span><input class="ob-pf-input" id="tm-log-note" placeholder="e.g., Steady incline walk post-push" /></div>
        </div>
        <button class="ob-continue-btn" onclick="submitTreadmillLog()">Save Treadmill Run <i class="fa-solid fa-check"></i></button>
      `;
      document.getElementById('sheet-backdrop').classList.add('open');
      return;
    }
    const setsPlan = ensureSetsPlan(ex);
    const activeSetIdx = Math.min(ui.activeSetIdx || 0, setsPlan.length - 1);
    ui.activeSetIdx = activeSetIdx;
    const activeSet = setsPlan[activeSetIdx];
    const unit = activeSet.unit || ui.logSetUnit || 'kg';
    const defWeight = ex.mode === 'Bodyweight'
      ? state.measurements.weight
      : (unit === 'lb' ? +(activeSet.weight * 2.20462).toFixed(1) : activeSet.weight);
    const defReps = activeSet.reps || 10;
    const zone = getRepZone(defReps);
    const presets = [5, 8, 10, 12, 15];

    c.innerHTML = `
      <div class="sheet-head-block">
        <div>
          <h3 class="sheet-title-lg">${ex.title} — Set ${activeSetIdx + 1}</h3>
          <p class="sheet-sub">${ex.mode} • Select a set or tap reps on any set</p>
        </div>
        <div class="unit-toggle-pill">
          <button class="${unit === 'kg' ? 'active' : ''}" onclick="changeActiveSetUnit('kg')">KG</button>
          <button class="${unit === 'lb' ? 'active' : ''}" onclick="changeActiveSetUnit('lb')">LB</button>
        </div>
      </div>

      <!-- Dynamic Set Selector Strip -->
      <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
        ${setsPlan.map((st, idx) => `
          <button class="sel-chip ${idx === activeSetIdx ? 'active' : ''}"
                  style="padding:7px 13px;font-size:12px;"
                  onclick="selectSetIdx(${idx})">
            ${st.done ? '✓ ' : ''}Set ${idx + 1}
          </button>
        `).join('')}
        <button class="sel-chip" style="padding:7px 13px;font-size:12px;background:var(--accent-lime);color:var(--accent-ink);border-color:var(--accent-lime);" onclick="addDynamicSet()">
          + Add Set
        </button>
        ${setsPlan.length > 1 ? `<button class="sel-chip" style="padding:7px 11px;font-size:12px;color:#DC2626;" onclick="removeActiveSet()"><i class="fa-regular fa-trash-can"></i></button>` : ''}
      </div>

      <!-- Plate Weight for Selected Set -->
      <div class="ob-pill-field">
        <div class="ob-pf-icon"><i class="fa-solid fa-weight-hanging"></i></div>
        <div class="ob-pf-content">
          <span class="ob-pf-label">Set ${activeSetIdx + 1} Plate Weight (${unit.toUpperCase()})</span>
          <input class="ob-pf-input" type="number" step="0.5" id="ls-weight" value="${defWeight}" oninput="updateActiveSetWeight(this.value)" />
        </div>
      </div>

      <!-- Color-Marked Reps Selector for Active Set -->
      <div>
        <span class="mybod-section-lbl" style="display:block;margin-bottom:8px;">Set ${activeSetIdx + 1} Reps (Auto-calculates Intensity & Break)</span>
        <div class="rep-color-grid">
          ${presets.map(rp => {
            const z = getRepZone(rp);
            return `
              <button class="rep-color-pill ${defReps === rp ? 'active' : ''}"
                      style="background:${z.color};color:${z.text};"
                      onclick="selectSetAndReps(${activeSetIdx}, ${rp})">
                ${rp}
              </button>
            `;
          }).join('')}
        </div>
      </div>

      <div class="ob-pill-field">
        <div class="ob-pf-icon"><i class="fa-solid fa-hashtag"></i></div>
        <div class="ob-pf-content">
          <span class="ob-pf-label">Custom Reps for Set ${activeSetIdx + 1}</span>
          <input class="ob-pf-input" type="number" id="ls-reps" value="${defReps}" min="1" max="100" oninput="selectSetAndReps(${activeSetIdx}, this.value, true)" />
        </div>
      </div>

      <div class="studio-card" id="ls-zone-preview" style="background:${zone.color};color:${zone.text};padding:13px 16px;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong>Set ${activeSetIdx + 1}: ${zone.label} (${defReps} reps)</strong>
          <strong>${zone.intensityPct}% 1RM</strong>
        </div>
        <div style="font-size:12px;margin-top:3px;opacity:0.9;">
          Calculated Break Time: <strong>${formatSec(zone.breakSec)}</strong> (${zone.breakSec}s)
        </div>
      </div>

      <!-- Individual Sets Overview (Tapping reps chooses that set automatically) -->
      <div>
        <span class="mybod-section-lbl" style="display:block;margin-bottom:6px;">All Sets Plan (Tap any set to switch)</span>
        <div style="display:flex;flex-direction:column;gap:6px;">
          ${setsPlan.map((st, idx) => {
            const sz = getRepZone(st.reps);
            return `
              <div class="record-row" onclick="selectSetIdx(${idx})" style="cursor:pointer;padding:9px 14px;${idx === activeSetIdx ? 'border:1.5px solid var(--ink);' : ''}">
                <span><strong>${st.done ? '✓ ' : ''}Set ${idx + 1}</strong> • ${st.weight} kg</span>
                <div style="display:flex;gap:6px;align-items:center;">
                  <span class="rep-badge" style="background:${sz.color};color:${sz.text};" onclick="event.stopPropagation();selectSetIdx(${idx})">${st.reps} reps</span>
                  <span style="font-size:11px;color:var(--text-secondary);">${sz.intensityPct}%</span>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div class="ob-pill-field">
        <div class="ob-pf-icon"><i class="fa-regular fa-note-sticky"></i></div>
        <div class="ob-pf-content">
          <span class="ob-pf-label">Set ${activeSetIdx + 1} Note (Monthly Tracked)</span>
          <input class="ob-pf-input" type="text" id="ls-note" value="${activeSet.note || ''}" placeholder="e.g., Slow eccentric, strong pump" />
        </div>
      </div>

      <button class="ob-continue-btn" onclick="submitLogSetSheet()">
        <span>Record Set ${activeSetIdx + 1} & Start Break</span> <i class="fa-solid fa-stopwatch"></i>
      </button>
    `;
  } else if (type === 'ex_records') {
    const ex = state.routines[ui.player.activeIdx];
    const logs = state.workoutLogs.filter(l => l.exerciseId === ex.id).slice().reverse();
    c.innerHTML = `
      <div class="sheet-head-block">
        <div>
          <h3 class="sheet-title-lg">${ex.title} Records</h3>
          <p class="sheet-sub">${logs.length} sets logged • Plate weights, intensity & notes</p>
        </div>
      </div>
      ${logs.length === 0 ? '<div class="empty-state">No sets recorded yet. Tap + Log Set during training.</div>' : logs.map(l => {
        const z = getRepZone(l.reps);
        const wDisp = l.rawWeight ? `${l.rawWeight} ${l.unit || 'kg'}` : `${l.weight} kg`;
        return `
          <div class="record-row" style="flex-direction:column;align-items:stretch;gap:6px;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <div>
                <strong>${wDisp}</strong> ×
                <span class="rep-badge" style="background:${l.repColor || z.color};color:${l.repText || z.text};">${l.reps} reps</span>
                ${l.tillFailure ? '<span class="sc-badge" style="background:var(--accent-soft);color:var(--accent-soft-ink);font-weight:700;">FAILURE</span>' : ''}
              </div>
              <span class="sc-badge">${l.intensityPct || z.intensityPct}% • ${formatSec(l.breakSec || z.breakSec)} rest</span>
            </div>
            <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--text-secondary);">
              <span>${l.date} • ${l.mode}</span>
              <span>${Math.round(l.volume)} kg vol</span>
            </div>
            ${l.note ? `<div style="font-size:12px;background:var(--bg-surface);padding:6px 10px;border-radius:10px;"><i class="fa-regular fa-note-sticky"></i> ${l.note}</div>` : ''}
          </div>
        `;
      }).join('')}
    `;
  } else if (type === 'coach') {
    const log = getTodayLog();
    const setsToday = state.workoutLogs.filter(l => l.date === todayISO()).length;
    const calDiff = state.profile.dailyCalorieTarget - log.calories;
    c.innerHTML = `
      <div class="sheet-head-block">
        <div>
          <h3 class="sheet-title-lg">Personal AI Coach</h3>
          <p class="sheet-sub">Calculated strictly from your logged data</p>
        </div>
        <span class="sc-badge">${state.profile.phase}</span>
      </div>
      <div class="mybod-row" onclick="openSheet('app_notif')" style="margin-bottom:4px;">
        <div class="mybod-row-icon" style="background:var(--accent-soft);color:var(--accent-soft-ink);"><i class="fa-solid fa-bell"></i></div>
        <div class="mybod-row-body">
          <div class="mybod-row-title">Push Alerts &amp; Messenger Sound</div>
          <div class="mybod-row-sub">Enable notifications, chime sound &amp; test banner</div>
        </div>
        <i class="fa-solid fa-chevron-right mybod-row-chev"></i>
      </div>
      <div class="studio-card lime">
        <strong>${state.profile.name}'s Daily Assessment</strong>
        <p style="font-size:13px;margin-top:6px;line-height:1.55;">
          • <strong>Calorie Surplus:</strong> ${calDiff > 0 ? `${calDiff} kcal remaining today.` : 'Surplus target reached!'}<br>
          • <strong>Low-Protein Focus:</strong> Prioritize calorie-dense carbs & healthy fats around your ${getTodayPlanInfo().activeTag} session.<br>
          • <strong>Today's Output:</strong> ${setsToday} sets logged • ${log.waterMl}ml water • ${log.sleepHrs}h sleep.
        </p>
      </div>
    `;
  } else if (type === 'meal') {
    c.innerHTML = `
      <div class="sheet-head-block">
        <div><h3 class="sheet-title-lg">Log Meal</h3><p class="sheet-sub">Track calories & protein toward your bulking target</p></div>
      </div>
      <div class="ob-pill-field">
        <div class="ob-pf-icon"><i class="fa-solid fa-utensils"></i></div>
        <div class="ob-pf-content"><span class="ob-pf-label">Meal Name</span><input class="ob-pf-input" id="m-name" placeholder="e.g., Rice, Eggs & Banana Shake" /></div>
      </div>
      <div class="two-col">
        <div class="ob-pill-field"><div class="ob-pf-content"><span class="ob-pf-label">Calories (kcal)</span><input class="ob-pf-input" type="number" id="m-cal" value="550" /></div></div>
        <div class="ob-pill-field"><div class="ob-pf-content"><span class="ob-pf-label">Protein (g)</span><input class="ob-pf-input" type="number" id="m-pro" value="20" /></div></div>
      </div>
      <button class="ob-continue-btn" onclick="saveMealLog()">Save Meal <i class="fa-solid fa-check"></i></button>
    `;
  } else if (type === 'widget_config') {
    const wp = getMobWidgetPrefs();
    c.innerHTML = `
      <div class="sheet-head-block">
        <div>
          <h3 class="sheet-title-lg">Today's Sets Widget</h3>
          <p class="sheet-sub">Customize layout, color style, quick +1 set &amp; displayed stats</p>
        </div>
        <span class="sc-badge" style="cursor:pointer;" onclick="saveMobWidgetPref({enabled:${!wp.enabled}})">${wp.enabled ? 'Visible ✓' : 'Hidden'}</span>
      </div>

      <div class="ob-pill-field">
        <div class="ob-pf-icon"><i class="fa-solid fa-heading"></i></div>
        <div class="ob-pf-content">
          <span class="ob-pf-label">Widget Title</span>
          <input class="ob-pf-input" id="wg-title-inp" value="${mobEscHtml(wp.customTitle || "Today's Sets")}" placeholder="Today's Sets" onchange="saveMobWidgetPref({customTitle:this.value.trim() || \"Today's Sets\"})" />
        </div>
      </div>

      <div>
        <span class="mybod-section-lbl" style="display:block;margin-bottom:6px;">Layout Style</span>
        <div class="chip-select-grid">
          ${[['detailed', 'Detailed Rows'], ['compact', 'Compact Chips'], ['ring', 'Ring + Rows']].map(([k, lbl]) => `
            <div class="sel-chip ${wp.layout === k ? 'active' : ''}" onclick="saveMobWidgetPref({layout:'${k}'})">${lbl}</div>
          `).join('')}
        </div>
      </div>

      <div>
        <span class="mybod-section-lbl" style="display:block;margin-bottom:6px;">Card Theme</span>
        <div class="chip-select-grid">
          ${[['light', 'Clean White'], ['accent', 'Accent Glow'], ['dark', 'Dark Studio']].map(([k, lbl]) => `
            <div class="sel-chip ${wp.theme === k ? 'active' : ''}" onclick="saveMobWidgetPref({theme:'${k}'})">${lbl}</div>
          `).join('')}
        </div>
      </div>

      <div>
        <span class="mybod-section-lbl" style="display:block;margin-bottom:6px;">Widget Options</span>
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${[
            ['showQuickLog', 'Quick "+1 Set" Buttons on Home', wp.showQuickLog],
            ['showSetsCount', 'Show Sets Fraction (Done / Target)', wp.showSetsCount],
            ['showProgressBar', 'Show Completion Progress Bar', wp.showProgressBar],
            ['showBurn', 'Show Calories Burned & Gym Minutes', wp.showBurn],
            ['showCompleted', 'Keep Completed Exercises Visible', wp.showCompleted]
          ].map(([k, lbl, on]) => `
            <div class="mybod-row" onclick="saveMobWidgetPref({${k}:${!on}})" style="padding:10px 14px;">
              <div class="mybod-row-body"><div class="mybod-row-title" style="font-size:13px;">${lbl}</div></div>
              <span class="sc-badge" style="${on ? 'background:var(--accent-lime);color:var(--accent-ink);' : ''}">${on ? 'ON' : 'OFF'}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  } else if (type === 'app_notif' || type === 'ios_install') {
    localStorage.setItem('mybod_notif_prompted', '1');
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;
    const isAndroidApk = Boolean(window.MYBODNativeNotify);
    const hasNotifApi = ('Notification' in window);
    const permTxt = isAndroidApk ? 'Android Native Bridge Active' : (hasNotifApi ? `Web Push: ${Notification.permission}` : (isStandalone ? 'Home Screen App Ready' : 'Safari Tab (Add to Home Screen for iOS Lock-Screen Push)'));
    const soundOn = localStorage.getItem('mybod_sound_off') !== '1';
    const curSound = getMobSoundChoice();
    const uid = localStorage.getItem('mybod_user_id') || 'guest';
    const customName = localStorage.getItem(`mybod_custom_sound_name_${uid}`) || '';
    c.innerHTML = `
      <div class="sheet-title" style="font-size:16px;font-weight:700;margin-bottom:6px;">🔔 Notifications &amp; Custom Message Sounds</div>
      <div id="notif-sheet-status" style="font-size:12.5px;color:var(--text-secondary);background:var(--bg-warm);border:1px solid var(--border-subtle);border-radius:12px;padding:9px 12px;margin-bottom:10px;">
        Status: <strong>${permTxt}</strong> • Active Sound: <strong>${mobEscHtml(getMobSoundDisplayName())}</strong>
      </div>
      <div style="display:flex;flex-direction:column;gap:10px;margin-bottom:14px;">
        <div style="padding:12px;border-radius:14px;background:var(--bg-warm);border:1px solid var(--border-subtle);">
          <strong style="font-size:13px;"><i class="fa-solid fa-music"></i> Incoming Message Sound</strong>
          <p style="font-size:11.5px;color:#6E6E6A;margin:3px 0 8px;">Tap a chime to select &amp; preview, or upload your own audio clip:</p>
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;">
            ${Object.entries(MOB_SOUND_PRESETS).map(([k, meta]) => `
              <button type="button" class="mini-pill-btn" style="padding:6px 11px;font-size:11.5px;${curSound === k ? 'background:var(--accent-lime);color:var(--accent-ink);font-weight:800;' : ''}"
                      onclick="setMobSoundChoice('${k}')">${meta.label}</button>
            `).join('')}
            ${customName ? `
              <button type="button" class="mini-pill-btn" style="padding:6px 11px;font-size:11.5px;${curSound === 'custom' ? 'background:var(--accent-lime);color:var(--accent-ink);font-weight:800;' : ''}"
                      onclick="setMobSoundChoice('custom')">🎵 ${mobEscHtml(customName.slice(0, 18))}</button>
            ` : ''}
          </div>
          <label class="mini-pill-btn" style="width:100%;padding:9px 12px;background:#FFFFFF;border:1px solid var(--border-subtle);display:flex;align-items:center;justify-content:center;gap:6px;cursor:pointer;font-size:12px;">
            <i class="fa-solid fa-upload"></i> ${customName ? `Replace Custom Audio (${mobEscHtml(customName)})` : 'Upload Custom Audio (MP3 / M4A / WAV)'}
            <input type="file" accept="audio/*" style="display:none;" onchange="uploadMobCustomSound(this)" />
          </label>
        </div>
        <button class="mini-pill-btn" style="width:100%;padding:11px;background:var(--dark-pill);color:#FFFFFF;" onclick="testMobNotifWithSound()">🔔 Test Custom Sound &amp; Notification Bar</button>
        <div style="padding:12px;border-radius:14px;background:var(--bg-warm);border:1px solid var(--border-subtle);">
          <strong style="font-size:13px;"><i class="fa-brands fa-android"></i> Android App / Browser</strong>
          <p style="font-size:12px;color:#6E6E6A;margin:4px 0 8px;">Activates Android system tray alerts with sender name and message preview.</p>
          <button class="mini-pill-btn" style="width:100%;padding:10px;background:var(--accent-lime);color:var(--accent-ink);" onclick="requestAndroidNotifications()">Allow Android Notifications</button>
        </div>
        <div style="padding:12px;border-radius:14px;background:var(--bg-warm);border:1px solid var(--border-subtle);">
          <strong style="font-size:13px;"><i class="fa-brands fa-apple"></i> iPhone 15 (iOS Safari)</strong>
          <p style="font-size:12px;color:#6E6E6A;margin:4px 0 8px;">
            ${isStandalone
              ? '✅ Running as iPhone Home Screen App. Tap below to allow lock-screen push notifications.'
              : 'In Safari, tap <strong>Share (↑) → Add to Home Screen</strong>, open MYBOD from your Home Screen icon, then tap below.'}
          </p>
          <button class="mini-pill-btn" style="width:100%;padding:10px;background:var(--accent-lime);color:var(--accent-ink);" onclick="requestMobNotifications()">Allow iPhone Push Alerts</button>
        </div>
        <div class="mybod-row" onclick="const off=localStorage.getItem('mybod_sound_off')==='1';localStorage.setItem('mybod_sound_off',off?'0':'1');if(off)playMobMessengerChime();openSheet('app_notif');" style="padding:10px 14px;">
          <div class="mybod-row-icon"><i class="fa-solid fa-volume-high"></i></div>
          <div class="mybod-row-body">
            <div class="mybod-row-title">Message Notification Sound</div>
            <div class="mybod-row-sub">${soundOn ? `Active (${mobEscHtml(getMobSoundDisplayName())})` : 'Muted — tap to enable sound'}</div>
          </div>
          <span class="sc-badge">${soundOn ? 'ON' : 'OFF'}</span>
        </div>
      </div>
    `;
  } else if (type === 'report') {
    const thisMonth = todayISO().slice(0, 7);
    const monthName = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    const monthLogs = state.workoutLogs.filter(l => l.date.startsWith(thisMonth));
    const totalVol = Math.round(monthLogs.reduce((a, b) => a + b.volume, 0));
    const avgInt = monthLogs.length
      ? Math.round(monthLogs.reduce((a, b) => a + (b.intensityPct || getRepZone(b.reps).intensityPct), 0) / monthLogs.length)
      : 0;

    // Group by exercise for smart monthly presentation
    const byEx = {};
    monthLogs.forEach(l => {
      if (!byEx[l.title]) byEx[l.title] = { sets: 0, vol: 0, maxKg: 0, notes: [], logs: [] };
      byEx[l.title].sets++;
      byEx[l.title].vol += l.volume;
      byEx[l.title].maxKg = Math.max(byEx[l.title].maxKg, l.weight);
      if (l.note) byEx[l.title].notes.push(`${l.date.slice(5)}: ${l.note}`);
      byEx[l.title].logs.push(l);
    });

    c.innerHTML = `
      <div class="sheet-head-block">
        <div>
          <h3 class="sheet-title-lg">${monthName}</h3>
          <p class="sheet-sub">Monthly All-Over Data & Exercise Notes</p>
        </div>
        <span class="sc-badge">${avgInt}% avg int</span>
      </div>
      <div class="metrics-grid">
        <div class="metric-box"><div><label>Monthly Sets</label><strong>${monthLogs.length}</strong></div></div>
        <div class="metric-box"><div><label>Monthly Volume</label><strong>${totalVol} kg</strong></div></div>
        <div class="metric-box"><div><label>Current Weight</label><strong>${state.measurements.weight} kg</strong></div></div>
        <div class="metric-box"><div><label>Goal Weight</label><strong>${state.profile.goalWeightKg} kg</strong></div></div>
        <div class="metric-box"><div><label>Today Sleep</label><strong>${getTodayLog().sleepHrs} h</strong></div></div>
        <div class="metric-box"><div><label>Plan Week</label><strong>Week ${state.profile.planWeek || 1}</strong></div></div>
      </div>

      <span class="mybod-section-lbl">Exercise Breakdown & Notes</span>
      ${Object.keys(byEx).length === 0
        ? '<div class="empty-state">No sets logged this month yet.</div>'
        : Object.entries(byEx).map(([title, info]) => `
          <div class="studio-card" style="padding:14px 16px;">
            <div class="sc-header" style="margin-bottom:8px;">
              <span class="sc-title" style="font-size:15px;">${title}</span>
              <span class="sc-badge">${info.sets} sets • max ${info.maxKg}kg</span>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:${info.notes.length ? '8px' : '0'};">
              ${info.logs.slice(-6).map(l => {
                const z = getRepZone(l.reps);
                return `<span class="rep-badge" style="background:${l.repColor || z.color};color:${l.repText || z.text};">${l.rawWeight || l.weight}${l.unit || 'kg'}×${l.reps}</span>`;
              }).join('')}
            </div>
            ${info.notes.length ? `
              <div style="font-size:12px;color:var(--text-secondary);border-top:1px solid var(--border-subtle);padding-top:6px;line-height:1.45;">
                ${info.notes.map(n => `<div>• ${n}</div>`).join('')}
              </div>
            ` : ''}
          </div>
        `).join('')}

      <button class="ob-continue-btn" onclick="exportBackupJSON()">Export Monthly JSON <i class="fa-solid fa-download"></i></button>
    `;
  } else if (type === 'ex_records') {
    const ex = state.routines[ui.player.activeIdx] || state.routines[0];
    const exLogs = ex ? state.workoutLogs.filter(l => l.title === ex.title || l.routineId === ex.id).slice().reverse() : [];
    const bestKg = exLogs.length ? Math.max(...exLogs.map(l => Number(l.weight || 0))) : 0;
    c.innerHTML = `
      <div class="sheet-head-block">
        <div>
          <h3 class="sheet-title-lg">${ex ? mobEscHtml(ex.title) : 'Exercise'} Records</h3>
          <p class="sheet-sub">${exLogs.length} logged sets • Best: ${bestKg} kg</p>
        </div>
        <span class="sc-badge">${ex ? mobEscHtml(ex.mode) : ''}</span>
      </div>
      ${exLogs.length === 0
        ? '<div class="empty-state">No sets logged for this exercise yet. Complete a set below to set your first record!</div>'
        : exLogs.slice(0, 20).map(l => {
            const z = getRepZone(l.reps || 10);
            return `<div class="record-row">
              <div><strong>${l.date || todayISO()}</strong><div style="font-size:11px;color:#6E6E6A;">${mobEscHtml(l.note || 'Logged set')}</div></div>
              <span class="rep-badge" style="background:${l.repColor || z.color};color:${l.repText || z.text};">${l.rawWeight || l.weight}${l.unit || 'kg'} × ${l.reps}</span>
            </div>`;
          }).join('')}
    `;
  } else {
    c.innerHTML = `<div class="empty-state">Panel unavailable</div>`;
  }

  document.getElementById('sheet-backdrop').classList.add('open');
}

function ensureSetsPlan(ex) {
  if (!ex.setsPlan || !Array.isArray(ex.setsPlan) || ex.setsPlan.length === 0) {
    const count = Math.max(1, ex.targetSets || 4);
    ex.setsPlan = Array.from({ length: count }, () => ({
      weight: ex.weight || 20,
      unit: 'kg',
      reps: ex.targetReps || 10,
      note: '',
      done: false
    }));
  }
  return ex.setsPlan;
}

function selectSetIdx(idx) {
  ui.activeSetIdx = idx;
  openSheet('log_set');
}

function addDynamicSet() {
  const ex = state.routines[ui.player.activeIdx];
  const plan = ensureSetsPlan(ex);
  const last = plan[plan.length - 1] || { weight: ex.weight, unit: 'kg', reps: ex.targetReps || 10 };
  plan.push({ weight: last.weight, unit: last.unit || 'kg', reps: last.reps, note: '', done: false });
  ex.targetSets = plan.length;
  ui.activeSetIdx = plan.length - 1;
  saveState();
  openSheet('log_set');
  syncPlayerUI();
}

function removeActiveSet() {
  const ex = state.routines[ui.player.activeIdx];
  const plan = ensureSetsPlan(ex);
  if (plan.length <= 1) return;
  plan.splice(ui.activeSetIdx || 0, 1);
  ex.targetSets = plan.length;
  ui.activeSetIdx = Math.max(0, Math.min(ui.activeSetIdx || 0, plan.length - 1));
  saveState();
  openSheet('log_set');
  syncPlayerUI();
}

function changeActiveSetUnit(unit) {
  const ex = state.routines[ui.player.activeIdx];
  const plan = ensureSetsPlan(ex);
  plan[ui.activeSetIdx || 0].unit = unit;
  ui.logSetUnit = unit;
  saveState();
  openSheet('log_set');
}

function updateActiveSetWeight(val) {
  const ex = state.routines[ui.player.activeIdx];
  const plan = ensureSetsPlan(ex);
  const st = plan[ui.activeSetIdx || 0];
  const num = parseFloat(val) || 0;
  st.weight = st.unit === 'lb' ? +(num * 0.453592).toFixed(1) : num;
  saveState();
}

function selectSetAndReps(setIdx, rpVal, fromInput = false) {
  const ex = state.routines[ui.player.activeIdx];
  const plan = ensureSetsPlan(ex);
  const rp = Math.max(1, parseInt(rpVal, 10) || 10);
  // Automatically choose that set when selecting reps for it
  ui.activeSetIdx = setIdx;
  plan[setIdx].reps = rp;
  saveState();
  if (fromInput) {
    updateLogSetPreview(rp);
  } else {
    openSheet('log_set');
  }
}

function updateLogSetPreview(val) {
  const rp = Math.max(1, parseInt(val, 10) || 10);
  ui.logSetReps = rp;
  const zone = getRepZone(rp);
  const card = document.getElementById('ls-zone-preview');
  if (!card) return;
  card.style.background = zone.color;
  card.style.color = zone.text;
  card.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;">
      <strong>Set ${(ui.activeSetIdx || 0) + 1}: ${zone.label} (${rp} reps)</strong>
      <strong>${zone.intensityPct}% 1RM</strong>
    </div>
    <div style="font-size:12px;margin-top:4px;opacity:0.9;">
      Calculated Break Time: <strong>${formatSec(zone.breakSec)}</strong> (${zone.breakSec}s)
    </div>
  `;
}

function submitLogSetSheet() {
  const ex = state.routines[ui.player.activeIdx];
  const plan = ensureSetsPlan(ex);
  const idx = ui.activeSetIdx || 0;
  const st = plan[idx];
  const w = parseFloat(document.getElementById('ls-weight').value) || 0;
  const r = parseInt(document.getElementById('ls-reps').value, 10) || 10;
  const note = document.getElementById('ls-note').value || '';
  const unit = st.unit || ui.logSetUnit || 'kg';

  st.reps = r;
  st.note = note;
  st.done = true;
  st.weight = unit === 'lb' ? +(w * 0.453592).toFixed(1) : w;

  // Auto-advance activeSetIdx to the next set if available
  if (idx + 1 < plan.length) ui.activeSetIdx = idx + 1;

  closeSheet();
  logCompletedSet(r, w, unit, note);
}

function updateTreadmillLogPreview() {
  const mins = Math.max(1, parseFloat(document.getElementById('tm-log-min').value) || 1);
  const spd = Math.max(0.5, Math.min(25, parseFloat(document.getElementById('tm-log-spd').value) || 6));
  const inc = Math.max(0, Math.min(25, parseInt(document.getElementById('tm-log-inc').value, 10) || 0));
  const km = spd * (mins / 60);
  const kcal = calcTreadmillKcalPerSec(spd, inc, state.measurements.weight) * mins * 60;
  const prev = document.getElementById('tm-log-preview');
  if (prev) {
    prev.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;"><strong>${km.toFixed(2)} km</strong><strong>${Math.round(kcal)} kcal burned</strong></div>`;
  }
}

function submitTreadmillLog() {
  const mins = Math.max(1, parseFloat(document.getElementById('tm-log-min').value) || 20);
  const spd = Math.max(0.5, Math.min(25, parseFloat(document.getElementById('tm-log-spd').value) || 6));
  const inc = Math.max(0, Math.min(25, parseInt(document.getElementById('tm-log-inc').value, 10) || 0));
  const note = document.getElementById('tm-log-note').value.trim();
  const km = +(spd * (mins / 60)).toFixed(2);
  const kcal = Math.round(calcTreadmillKcalPerSec(spd, inc, state.measurements.weight) * mins * 60);

  state.workoutLogs.push({
    id: Date.now(),
    date: todayISO(),
    exerciseId: 'treadmill',
    title: 'Treadmill',
    mode: `${spd}km/h • Inc ${inc}`,
    rawWeight: km,
    unit: 'km',
    weight: km,
    reps: mins,
    intensityPct: Math.min(95, Math.round(50 + spd * 2 + inc)),
    breakSec: 60,
    repColor: '#DFF553',
    repText: '#171717',
    note: note || `${km} km • ${kcal} kcal burned`,
    volume: kcal
  });
  saveState();
  closeSheet();
  syncPlayerUI();
  showToast(`Saved ${km} km • ${kcal} kcal`);
}

function saveExerciseConfig() {
  const ex = state.routines[ui.player.activeIdx];
  ex.targetSets = Math.max(1, parseInt(document.getElementById('cfg-sets').value, 10) || 4);
  if (!ex.tillFailure) ex.targetReps = Math.max(1, parseInt(document.getElementById('cfg-reps').value, 10) || 10);
  saveState();
  closeSheet();
  syncPlayerUI();
  showToast('Exercise configuration saved');
}

function closeSheet(e) {
  if (!e || e.target.id === 'sheet-backdrop') {
    document.getElementById('sheet-backdrop').classList.remove('open');
  }
}

function saveMealLog() {
  const log = getTodayLog();
  log.calories += parseInt(document.getElementById('m-cal').value, 10) || 0;
  log.proteinG += parseInt(document.getElementById('m-pro').value, 10) || 0;
  saveState();
  closeSheet();
  renderActiveTab();
  showToast('Meal logged');
}

function triggerCardPhotoUpload(cardId) {
  ui.uploadTargetCardId = cardId || 'all';
  document.getElementById('pic-uploader').click();
}

function handlePhotoUpload(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    const dataUrl = ev.target.result;
    state.photos.unshift({ id: 'ph_' + Date.now(), dataUrl, tag: ui.uploadTargetCardId, date: todayISO() });
    state.cardImages[ui.uploadTargetCardId] = dataUrl;
    saveState();
    if (document.getElementById('onboarding-screen').classList.contains('active')) renderOnboardingStep();
    else {
      if (document.getElementById('sheet-backdrop').classList.contains('open')) openSheet('card_images');
      renderActiveTab();
    }
    showToast('Card image updated');
  };
  reader.readAsDataURL(file);
  e.target.value = '';
}

function exportBackupJSON() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `MYBOD_backup_${todayISO()}.json`;
  a.click();
  showToast('Backup exported');
}

function handleImportJSON(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    try {
      state = { ...createInitialState(), ...JSON.parse(ev.target.result) };
      saveState();
      closeSheet();
      renderActiveTab();
      showToast('Backup restored');
    } catch { showToast('Invalid JSON file'); }
  };
  reader.readAsText(file);
}

function wipeAllData() {
  showToast('Only Admin can wipe user data. Your offline logs auto-sync when online.');
}

// ============================================================================
// 5. BOOT INTRO SEQUENCE + IDENTITY LOGIN / SYNC / INBOX
// ============================================================================
const API_BASE = window.location.origin.startsWith('http') ? window.location.origin : 'https://mybod.vercel.app';
let _syncTimer = null;

function mobAuthHeaders(extra = {}) {
  const tok = localStorage.getItem('mybod_token') || '';
  const h = { ...extra };
  if (tok) h['Authorization'] = 'Bearer ' + tok;
  return h;
}

function mobAuthMediaUrl(url) {
  if (!url) return '';
  const full = url.startsWith('http') ? url : `${API_BASE}${url}`;
  const tok = localStorage.getItem('mybod_token') || '';
  if (url.includes('/uploads/') && tok) {
    const sep = full.includes('?') ? '&' : '?';
    return `${full}${sep}token=${encodeURIComponent(tok)}`;
  }
  return full;
}

// ── CLIENT-SIDE AES-GCM-256 E2EE + IMAGE COMPRESSION (COMPATIBLE WITH DESKTOP) ──
const MOB_E2EE_DEFAULT_SECRET = 'MYBOD-AES256-COUPLE-VAULT-V1';
const _mobE2eeBlobCache = new Map();

function mobGetE2eePass() {
  return localStorage.getItem('mybod_e2ee_passphrase') || MOB_E2EE_DEFAULT_SECRET;
}

async function mobDeriveE2eeKey() {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(mobGetE2eePass()));
  return crypto.subtle.importKey('raw', hash, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
}

function mobU8ToB64(u8) {
  let s = '';
  for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
  return btoa(s);
}

function mobB64ToU8(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function mobE2eeEncryptText(plain) {
  if (!plain || !window.crypto || !crypto.subtle) return plain || '';
  const key = await mobDeriveE2eeKey();
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(plain)));
  const packed = new Uint8Array(12 + ct.length);
  packed.set(iv, 0); packed.set(ct, 12);
  return 'e2e1:' + mobU8ToB64(packed);
}

async function mobE2eeDecryptText(val) {
  if (!val || typeof val !== 'string' || !val.startsWith('e2e1:')) return val || '';
  if (!window.crypto || !crypto.subtle) return '[Encrypted]';
  try {
    const packed = mobB64ToU8(val.slice(5));
    const key = await mobDeriveE2eeKey();
    const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: packed.slice(0, 12) }, key, packed.slice(12));
    return new TextDecoder().decode(pt);
  } catch {
    return '🔒 Encrypted message';
  }
}

async function mobE2eeEncryptDataUrl(dataUrl) {
  if (!dataUrl || !window.crypto || !crypto.subtle) return dataUrl;
  const clean = dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;
  const rawBytes = mobB64ToU8(clean);
  const key = await mobDeriveE2eeKey();
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, rawBytes));
  const packed = new Uint8Array(12 + ct.length);
  packed.set(iv, 0); packed.set(ct, 12);
  return 'data:application/octet-stream;base64,' + mobU8ToB64(packed);
}

async function mobE2eeResolveMedia(m) {
  const raw = m.localPreview || m.mediaUrl || '';
  if (!raw) return '';
  if (!m.encrypted || raw.startsWith('data:image/') || raw.startsWith('data:video/') || raw.startsWith('data:audio/') || raw.startsWith('blob:')) {
    return raw.startsWith('data:') || raw.startsWith('blob:') ? raw : mobAuthMediaUrl(raw);
  }
  if (_mobE2eeBlobCache.has(m.id)) return _mobE2eeBlobCache.get(m.id);
  try {
    const res = await fetch(mobAuthMediaUrl(raw));
    if (!res.ok) return '';
    const buf = new Uint8Array(await res.arrayBuffer());
    if (buf.length <= 12) return '';
    const key = await mobDeriveE2eeKey();
    const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: buf.slice(0, 12) }, key, buf.slice(12));
    const isMp4Voice = (m.mediaName || '').toLowerCase().endsWith('.m4a') || (m.mediaName || '').toLowerCase().endsWith('.mp4');
    const mime = m.mediaType === 'image' ? 'image/jpeg'
      : (m.mediaType === 'video' ? 'video/mp4'
      : (m.mediaType === 'voice' ? (isMp4Voice ? 'audio/mp4' : 'audio/webm') : 'application/pdf'));
    const u = URL.createObjectURL(new Blob([pt], { type: mime }));
    _mobE2eeBlobCache.set(m.id, u);
    return u;
  } catch { return ''; }
}

function mobCompressImage(file, maxDim = 1280, quality = 0.78) {
  return new Promise(resolve => {
    const rd = new FileReader();
    rd.onload = () => {
      const img = new Image();
      img.onload = () => {
        let w = img.width, h = img.height;
        if (w > maxDim || h > maxDim) {
          if (w > h) { h = Math.round(h * (maxDim / w)); w = maxDim; }
          else { w = Math.round(w * (maxDim / h)); h = maxDim; }
        }
        const cv = document.createElement('canvas');
        cv.width = w; cv.height = h;
        cv.getContext('2d').drawImage(img, 0, 0, w, h);
        resolve(cv.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => resolve(rd.result);
      img.src = rd.result;
    };
    rd.readAsDataURL(file);
  });
}

function mobEscHtml(s) {
  return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function applyMobPermissions(perms) {
  state.permissions = perms || state.permissions || {};
  const p = state.permissions;
  document.querySelectorAll('.btab-item[data-tab]').forEach(b => {
    const t = b.getAttribute('data-tab');
    const key = t === 'workout' ? 'workouts' : (t === 'recovery' ? 'nutrition' : t);
    if (key && key !== 'home' && key !== 'settings') {
      b.style.display = p[key] === false ? 'none' : 'flex';
    }
  });
}

async function flushMobOfflineSync(showMsg = false) {
  const uid = localStorage.getItem('mybod_user_id');
  const tok = localStorage.getItem('mybod_token');
  if (!uid || !tok || !navigator.onLine) {
    if (showMsg) showToast('Offline — changes saved on device & will sync when online');
    return;
  }
  const key = `mybod_pending_sync_${uid}`;
  const raw = localStorage.getItem(key);
  if (!raw) {
    if (showMsg) showToast('All device data is already synced ✓');
    return;
  }
  try {
    const res = await fetch(`${API_BASE}/api/users/${encodeURIComponent(uid)}/sync`, {
      method: 'POST',
      headers: mobAuthHeaders({ 'Content-Type': 'application/json' }),
      body: raw
    });
    if (res.ok) {
      localStorage.removeItem(key);
      if (showMsg) showToast('Offline changes synced to server ✓');
    }
  } catch {
    if (showMsg) showToast('Waiting for network — changes kept safe on phone');
  }
}

window.addEventListener('online', () => {
  flushMobOfflineSync(false);
  if (typeof downloadAllOfflineContent === 'function') downloadAllOfflineContent(false);
  renderActiveTab();
});
window.addEventListener('offline', () => { renderActiveTab(); });

const _origSaveState = saveState;
saveState = function () {
  _origSaveState();
  const uid = localStorage.getItem('mybod_user_id');
  const tok = localStorage.getItem('mybod_token');
  if (!uid || !tok) return;
  const payloadStr = JSON.stringify({
    profile: state.profile,
    measurements: state.measurements,
    dailyLogs: state.dailyLogs,
    attendanceLogs: state.attendanceLogs || {},
    workoutLogs: state.workoutLogs,
    measurementHistory: state.measurementHistory,
    routines: state.routines
  });
  localStorage.setItem(`mybod_pending_sync_${uid}`, payloadStr);
  clearTimeout(_syncTimer);
  _syncTimer = setTimeout(() => { flushMobOfflineSync(false); }, 800);
};

function pickLoginIdentity(id) {
  const el = document.getElementById('mob-login-id');
  if (el) el.value = id;
  document.getElementById('mob-pick-lian')?.classList.toggle('active', id === 'lian');
  document.getElementById('mob-pick-momo')?.classList.toggle('active', id === 'momo');
  document.body.classList.toggle('theme-momo', id === 'momo');
  const bg = document.getElementById('mob-login-bg-img');
  if (bg) {
    bg.src = id === 'momo' ? '/assets/Momo%20in%20Gym.png' : '/assets/Lian%20in%20Black%20Tank%20Top.png';
    bg.style.opacity = '0.35';
  }
  const errEl = document.getElementById('mob-login-err');
  if (errEl) errEl.style.display = 'none';
  document.getElementById('mob-login-pin')?.focus();
}

const OFFLINE_PACK_VER = 'v3.1.0';
const _mobOfflinePack = { active: false, pct: 0, statusText: '' };

function updateOfflinePackUi() {
  const s = document.getElementById('mob-offline-sub');
  if (s) s.textContent = _mobOfflinePack.statusText || 'All app screens, photos, icons & videos ready offline ✓';
  const h = document.getElementById('mob-home-dl-bar');
  if (h) {
    if (_mobOfflinePack.active) {
      h.innerHTML = `<span><i class="fa-solid fa-cloud-arrow-down"></i> ${mobEscHtml(_mobOfflinePack.statusText)}</span><span>${_mobOfflinePack.pct}%</span>`;
    } else {
      h.style.display = 'none';
    }
  }
}

async function precacheUserAssetsOffline(routines) {
  try {
    if (!('caches' in window)) return;
    const cache = await caches.open('mybod-offline-v13');
    const urls = new Set([
      '/mobile/', '/mobile/index.html', '/mobile/manifest.json', '/mobile/styles.css', '/mobile/app.js',
      '/assets/muscle-map.js', '/assets/AppLogo.jpeg',
      '/assets/lian-welcome.png', '/assets/momo-welcome.png',
      '/assets/Lian%20in%20Black%20Tank%20Top.png', '/assets/Momo%20in%20Gym.png',
      '/Your%20Body%2C%20Your%20Standard_SPLASHSCREEN.png',
      '/assets/momo-card.jpg', '/assets/momo-focus-photo.jpg', '/assets/momo-bicep-curl.jpg',
      '/assets/momo-shoulder-press.jpg', '/assets/momo-side-raise.jpg',
      '/assets/model-lat-pulldown.jpg', '/assets/model-treadmill.png',
      'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css',
      'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap'
    ]);
    if (state && state.profile && state.profile.avatarUrl) {
      urls.add(mobAuthMediaUrl(state.profile.avatarUrl));
    }
    (routines || []).forEach(r => {
      if (r.defaultPhoto) urls.add(r.defaultPhoto.startsWith('/') ? r.defaultPhoto : '/' + r.defaultPhoto);
      if (r.modePhotos) Object.values(r.modePhotos).forEach(p => urls.add(p.startsWith('/') ? p : '/' + p));
    });
    const list = [...urls];
    for (let i = 0; i < list.length; i += 6) {
      await Promise.allSettled(list.slice(i, i + 6).map(u => cache.add(u)));
    }
  } catch {}
}

async function downloadAllOfflineContent(force = false) {
  if (_mobOfflinePack.active) return;
  if (!navigator.onLine) {
    if (force) showToast('Offline — connect once to download offline content');
    return;
  }
  const alreadyDone = localStorage.getItem('mybod_offline_pack_ver') === OFFLINE_PACK_VER;
  if (alreadyDone && !force) return;

  _mobOfflinePack.active = true;
  _mobOfflinePack.pct = 5;
  _mobOfflinePack.statusText = 'Downloading offline app shell & workout photos...';
  updateOfflinePackUi();
  if (force) showToast('Downloading full offline pack...');

  try {
    const routines = state.routines || [];
    await precacheUserAssetsOffline(routines);

    // Pre-cache His-Her & Inbox API snapshots for offline viewing
    const uid = localStorage.getItem('mybod_user_id');
    const tok = localStorage.getItem('mybod_token');
    if (uid && tok) {
      const peerId = uid === 'lian' ? 'momo' : 'lian';
      await Promise.allSettled([
        fetch(`${API_BASE}/api/his-her`, { headers: mobAuthHeaders() })
          .then(r => r.ok ? r.json() : null)
          .then(d => { if (d) localStorage.setItem(`mybod_hh_cache_${uid}`, JSON.stringify(d)); }),
        fetch(`${API_BASE}/api/messages?userId=${encodeURIComponent(uid)}&peerId=${encodeURIComponent(peerId)}`, { headers: mobAuthHeaders() })
          .then(r => r.ok ? r.json() : null)
          .then(d => { if (d && d.messages) localStorage.setItem(`mybod_inbox_${uid}_${peerId}`, JSON.stringify(d.messages.slice(-100))); })
      ]);
    }

    // Download all tutorial MP4 videos into IndexedDB sequentially
    const jobs = [];
    const seenVideo = new Set();
    routines.forEach(r => {
      const urls = getDirectVideosForExercise(r) || [];
      urls.forEach((vUrl, idx) => {
        const cleanUrl = normalizeMobVideoUrl(vUrl);
        const k = `${r.id}:${r.mode}:${cleanUrl}`;
        if (cleanUrl && !seenVideo.has(k)) {
          seenVideo.add(k);
          jobs.push({ id: r.id, mode: r.mode, idx, url: cleanUrl });
        }
      });
    });

    for (let i = 0; i < jobs.length; i++) {
      if (!navigator.onLine) break;
      const j = jobs[i];
      _mobOfflinePack.pct = Math.min(98, 20 + Math.round(((i + 1) / Math.max(1, jobs.length)) * 78));
      _mobOfflinePack.statusText = `Downloading form videos (${i + 1}/${jobs.length})...`;
      updateOfflinePackUi();
      await ensureBlobLoadedForAngle(j.id, j.mode, j.idx, j.url);
    }

    if (navigator.onLine) {
      localStorage.setItem('mybod_offline_pack_ver', OFFLINE_PACK_VER);
      _mobOfflinePack.pct = 100;
      _mobOfflinePack.statusText = `All workouts, photos & ${jobs.length} videos saved offline ✓`;
      showToast('Offline content downloaded — ready without internet ✓');
    }
  } catch {}
  _mobOfflinePack.active = false;
  updateOfflinePackUi();
}

async function submitMobileLogin() {
  if (typeof unlockMobAudio === 'function') unlockMobAudio();
  const idEl = document.getElementById('mob-login-id');
  const pinEl = document.getElementById('mob-login-pin');
  const errEl = document.getElementById('mob-login-err');
  const identity = (idEl?.value || '').trim().toLowerCase();
  const pin = (pinEl?.value || '').trim();
  if (!identity) {
    errEl.textContent = 'Select Lian, Momo, or enter your User ID.';
    errEl.style.display = 'block';
    return;
  }
  if (!pin) {
    errEl.textContent = 'Please enter your password.';
    errEl.style.display = 'block';
    return;
  }
  errEl.style.display = 'none';
  try {
    const res = await fetch(`${API_BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identity, pin })
    });
    const data = await res.json();
    if (!res.ok || !data.user || !data.token) {
      errEl.textContent = data.error || 'Wrong password. Please try again.';
      errEl.style.display = 'block';
      return;
    }
    const u = data.user;
    clearTimeout(_syncTimer);
    localStorage.setItem('mybod_token', data.token);
    localStorage.setItem('mybod_user_id', u.id);
    if (u.wipedAt) localStorage.setItem(`mybod_wiped_at_${u.id}`, u.wipedAt);
    state = loadState(u.id);
    state.profile = { ...state.profile, ...(u.profile || {}), avatarUrl: (u.profile && u.profile.avatarUrl) || '' };
    state.measurements = { ...state.measurements, ...(u.measurements || {}) };
    state.permissions = u.permissions || {};
    if (Array.isArray(u.routines) && u.routines.length) state.routines = u.routines;
    if (Array.isArray(u.schedule) && u.schedule.length) state.schedule = u.schedule;
    if (u.dailyLogs) state.dailyLogs = u.dailyLogs;
    if (u.attendanceLogs && typeof u.attendanceLogs === 'object') state.attendanceLogs = u.attendanceLogs;
    if (Array.isArray(u.workoutLogs)) state.workoutLogs = u.workoutLogs;
    if (Array.isArray(u.measurementHistory)) state.measurementHistory = u.measurementHistory;
    state.onboarding.completed = true;
    document.body.classList.toggle('theme-momo', u.id === 'momo' || u.gender === 'female');
    _origSaveState();
    applyMobPermissions(state.permissions);
    downloadAllOfflineContent(false);
    initMobStepCounter();
    startMobNotifPoller();
    showToast(`Signed in: ${state.profile.name}`);
    autoAskNotificationPermission();
    showWelcomeReadyThenDashboard(u.id === 'momo' || u.gender === 'female', state.profile.name, 0);
  } catch {
    errEl.textContent = 'Network error — check connection';
    errEl.style.display = 'block';
  }
}

function logoutMobileUser() {
  clearInterval(_mobAlertTimer);
  clearTimeout(_syncTimer);
  localStorage.removeItem('mybod_user_id');
  localStorage.removeItem('mybod_token');
  state = createInitialState();
  document.body.classList.remove('theme-momo');
  goScreen('login-screen');
  showToast('Logged out');
}

let _inbPoll = null;
let _stagedMedia = null;
let _mobInbFilter = 'all';
let _mobReplyTo = null;
let _mobRecorder = null;
let _mobRecChunks = [];
let _mobRecStart = 0;
let _lastMobDecMsgs = [];

function setMobInbFilter(f, btn) {
  _mobInbFilter = f;
  document.querySelectorAll('#inbox-screen .filter-pill').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  refreshMobileInbox();
}

function openInboxScreen() {
  const myId = localStorage.getItem('mybod_user_id') || 'lian';
  const peerId = myId === 'lian' ? 'momo' : 'lian';
  document.getElementById('inb-peer-name').textContent = peerId === 'momo' ? 'Momo' : 'Lian';
  const peerAv = document.getElementById('inb-peer-avatar');
  if (peerAv) {
    peerAv.src = peerId === 'momo' ? '/assets/momo-card.jpg' : '/assets/Lian%20in%20Black%20Tank%20Top.png';
  }
  goScreen('inbox-screen');
  refreshMobileInbox();
  clearInterval(_inbPoll);
  _inbPoll = setInterval(refreshMobileInbox, 3500);
}

function closeInboxScreen() {
  clearInterval(_inbPoll);
  _inbPoll = null;
  goScreen('main-shell');
}

async function stageInboxMedia(input) {
  const f = input.files?.[0];
  if (!f) return;
  document.getElementById('inb-att-pop').style.display = 'none';
  let type = 'file';
  if (f.type.startsWith('image/')) type = 'image';
  else if (f.type.startsWith('video/')) type = 'video';
  else if (f.type.startsWith('audio/')) type = 'voice';
  const size = f.size < 1048576 ? Math.round(f.size / 1024) + ' KB' : (f.size / 1048576).toFixed(1) + ' MB';
  const dataUrl = type === 'image'
    ? await mobCompressImage(f, 1280, 0.78)
    : await new Promise(r => { const rd = new FileReader(); rd.onload = () => r(rd.result); rd.readAsDataURL(f); });
  _stagedMedia = { base64: dataUrl, name: f.name, type, size };
  const bar = document.getElementById('inb-attach-bar');
  const thumb = type === 'image' ? `<img src="${dataUrl}" style="width:36px;height:36px;border-radius:8px;object-fit:cover;">` : `<i class="fa-solid fa-${type === 'video' ? 'video' : 'file-lines'}"></i>`;
  bar.innerHTML = `<div style="display:flex;align-items:center;gap:8px;">${thumb}<span>${mobEscHtml(f.name)} (${size}) 🔒</span></div><button style="border:none;background:transparent;font-weight:700;cursor:pointer;" onclick="clearStagedMedia()">✕</button>`;
  bar.style.display = 'flex';
}

function clearStagedMedia() {
  _stagedMedia = null;
  const bar = document.getElementById('inb-attach-bar');
  if (bar) bar.style.display = 'none';
  ['inb-photo-inp', 'inb-cam-inp', 'inb-doc-inp'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
}

async function toggleMobVoice() {
  document.getElementById('inb-att-pop').style.display = 'none';
  if (_mobRecorder && _mobRecorder.state === 'recording') { stopMobVoice(); return; }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    _mobRecChunks = [];
    _mobRecStart = Date.now();
    const recOpts = {};
    let recMime = 'audio/webm', ext = 'webm';
    if (window.MediaRecorder && MediaRecorder.isTypeSupported) {
      if (MediaRecorder.isTypeSupported('audio/mp4')) { recMime = 'audio/mp4'; ext = 'm4a'; recOpts.mimeType = recMime; }
      else if (MediaRecorder.isTypeSupported('audio/webm')) { recMime = 'audio/webm'; ext = 'webm'; recOpts.mimeType = recMime; }
    }
    _mobRecorder = new MediaRecorder(stream, recOpts);
    _mobRecorder.ondataavailable = e => { if (e.data.size > 0) _mobRecChunks.push(e.data); };
    _mobRecorder.onstop = () => {
      stream.getTracks().forEach(t => t.stop());
      const sec = Math.max(1, Math.round((Date.now() - _mobRecStart) / 1000));
      const dur = `0:${String(sec).padStart(2, '0')}`;
      const blob = new Blob(_mobRecChunks, { type: recMime });
      const rd = new FileReader();
      rd.onload = () => {
        _stagedMedia = { base64: rd.result, name: `voice_${sec}s.${ext}`, type: 'voice', size: Math.round(blob.size/1024) + ' KB', voiceDuration: dur };
        const bar = document.getElementById('inb-attach-bar');
        bar.innerHTML = `<span><i class="fa-solid fa-microphone"></i> Voice (${dur}) 🔒</span><button style="border:none;background:transparent;font-weight:700;" onclick="clearStagedMedia()">✕</button>`;
        bar.style.display = 'flex';
      };
      rd.readAsDataURL(blob);
    };
    _mobRecorder.start();
    document.getElementById('inb-rec-bar').style.display = 'flex';
  } catch { showToast('Microphone permission required'); }
}

function stopMobVoice() {
  if (_mobRecorder && _mobRecorder.state === 'recording') _mobRecorder.stop();
  const rb = document.getElementById('inb-rec-bar');
  if (rb) rb.style.display = 'none';
}

function toggleMobAudio(id, btn) {
  const a = document.getElementById(id);
  if (!a) return;
  if (a.paused) { a.play(); btn.innerHTML = '<i class="fa-solid fa-pause"></i>'; a.onended = () => { btn.innerHTML = '<i class="fa-solid fa-play"></i>'; }; }
  else { a.pause(); btn.innerHTML = '<i class="fa-solid fa-play"></i>'; }
}

function cycleMobSpeed(id, btn) {
  const a = document.getElementById(id);
  if (!a) return;
  const s = [1, 1.5, 2];
  const n = s[(s.indexOf(a.playbackRate) + 1) % s.length];
  a.playbackRate = n;
  btn.textContent = n + 'x';
}

async function renderInboxBubbles(msgs, myId) {
  const box = document.getElementById('inb-thread');
  if (!box) return;
  const decMsgs = await Promise.all(msgs.map(async m => ({
    ...m,
    _decText: await mobE2eeDecryptText(m.text),
    _decReply: m.replyTo ? { ...m.replyTo, text: await mobE2eeDecryptText(m.replyTo.text) } : null,
    _decUrl: await mobE2eeResolveMedia(m)
  })));
  const q = (document.getElementById('inb-search-inp')?.value || '').trim().toLowerCase();
  let filtered = decMsgs;
  if (_mobInbFilter === 'notifications') filtered = filtered.filter(m => m.category === 'notification');
  else if (_mobInbFilter === 'chats') filtered = filtered.filter(m => m.category !== 'notification');
  if (q) filtered = filtered.filter(m => (m._decText || '').toLowerCase().includes(q) || (m.mediaName || '').toLowerCase().includes(q));
  _lastMobDecMsgs = filtered;

  box.innerHTML = filtered.length ? filtered.map((m, idx) => {
    const isMe = m.senderId === myId;
    const src = m._decUrl || '';
    const dName = (m.mediaName || 'File').replace(/\.enc$/i, '');
    let media = '';
    if (src && m.mediaType === 'image') {
      media = `<img src="${src}" onclick="window.open('${src}','_blank')" style="max-width:210px;border-radius:12px;margin-top:6px;display:block;" />`;
    } else if (src && m.mediaType === 'video') {
      media = `<video src="${src}" controls playsinline style="max-width:210px;border-radius:12px;margin-top:6px;display:block;"></video>`;
    } else if (src && m.mediaType === 'voice') {
      const aid = 'maud_' + m.id;
      media = `<div style="display:flex;align-items:center;gap:8px;background:#FFF;color:#171717;padding:6px 10px;border-radius:999px;margin-top:6px;"><audio id="${aid}" src="${src}"></audio><button onclick="toggleMobAudio('${aid}',this)" style="border:none;background:var(--accent-lime);color:var(--accent-ink);width:26px;height:26px;border-radius:50%;"><i class="fa-solid fa-play"></i></button><span style="font-size:11px;">${m.voiceDuration||'0:10'}</span><button onclick="cycleMobSpeed('${aid}',this)" style="border:1px solid #DDD;background:#FFF;border-radius:6px;font-size:10px;padding:2px 5px;">1x</button><a href="${src}" download="${mobEscHtml(dName)}" style="color:#171717;"><i class="fa-solid fa-download"></i></a></div>`;
    } else if (src && m.mediaType === 'file') {
      media = `<a href="${src}" target="_blank" download="${mobEscHtml(dName)}" style="display:flex;align-items:center;gap:8px;background:#FFF;color:#171717;padding:8px 10px;border-radius:10px;margin-top:6px;text-decoration:none;"><i class="fa-solid fa-file-pdf" style="color:#EF4444;font-size:18px;"></i><span style="font-size:12px;font-weight:600;">${mobEscHtml(dName)}</span><i class="fa-solid fa-download" style="margin-left:auto;"></i></a>`;
    }
    const replyQuote = m._decReply ? `<div style="font-size:11px;opacity:0.8;border-left:2px solid currentColor;padding-left:6px;margin-bottom:4px;">${mobEscHtml(m._decReply.senderId)}: ${mobEscHtml((m._decReply.text||'Media').slice(0,40))}</div>` : '';
    const reacts = m.reactions && Object.keys(m.reactions).length
      ? `<div style="display:flex;gap:4px;margin-top:4px;">${Object.entries(m.reactions).map(([em, l]) => `<button onclick="mobReactMsg('${m.id}','${em}')" style="border:1px solid rgba(0,0,0,0.1);background:#FFF;color:#171717;border-radius:999px;font-size:10px;padding:1px 6px;">${em} ${l.length}</button>`).join('')}</div>`
      : '';
    const tick = isMe ? (m.status === 'read' ? '✓✓ Read' : (m.status === 'delivered' ? '✓✓' : (m.status === 'sending' ? '...' : '✓'))) : '';
    const tm = (m.createdAt || '').slice(11, 16);
    return `
      <div class="inb-bubble ${isMe ? 'me' : 'peer'}">
        ${replyQuote}
        ${mobEscHtml(m._decText || '')}${media}${reacts}
        <div class="inb-time" style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <span style="display:flex;gap:6px;">
            <span onclick="mobReactMsg('${m.id}','❤️')" style="cursor:pointer;">❤️</span>
            <span onclick="mobReplyIdx(${idx})" style="cursor:pointer;">↩</span>
            ${isMe ? `<span onclick="mobEditMsgIdx(${idx})" style="cursor:pointer;">✎</span><span onclick="mobDelMsg('${m.id}')" style="cursor:pointer;">✕</span>` : ''}
          </span>
          <span>${m.encrypted ? '🔒 ' : ''}${tm} ${m.edited ? '(edited)' : ''} ${tick}</span>
        </div>
      </div>`;
  }).join('') : '<div style="text-align:center;color:#6E6E6A;font-size:13px;margin-top:40px;">No messages yet. End-to-end encrypted.</div>';
  box.scrollTop = box.scrollHeight;
}

function mobReplyIdx(idx) {
  const m = _lastMobDecMsgs[idx];
  if (!m) return;
  _mobReplyTo = { id: m.id, senderId: m.senderId, text: m._decText || 'Media' };
  const bar = document.getElementById('inb-reply-bar');
  if (bar) {
    bar.innerHTML = `<span>Replying to ${mobEscHtml(m.senderId)}: ${mobEscHtml(_mobReplyTo.text.slice(0, 40))}</span><button style="border:none;background:transparent;font-weight:700;" onclick="_mobReplyTo=null;document.getElementById('inb-reply-bar').style.display='none'">✕</button>`;
    bar.style.display = 'flex';
  }
}

async function mobReactMsg(id, emoji) {
  const myId = localStorage.getItem('mybod_user_id') || 'lian';
  await fetch(`${API_BASE}/api/messages/${id}`, { method: 'PUT', headers: mobAuthHeaders({ 'Content-Type': 'application/json' }), body: JSON.stringify({ emoji, userId: myId }) }).catch(() => {});
  refreshMobileInbox();
}

async function mobEditMsgIdx(idx) {
  const m = _lastMobDecMsgs[idx];
  if (!m) return;
  const nxt = prompt('Edit message:', m._decText || '');
  if (nxt === null || !nxt.trim()) return;
  const encText = await mobE2eeEncryptText(nxt.trim());
  await fetch(`${API_BASE}/api/messages/${m.id}`, { method: 'PUT', headers: mobAuthHeaders({ 'Content-Type': 'application/json' }), body: JSON.stringify({ text: encText, encrypted: true }) }).catch(() => {});
  refreshMobileInbox();
}

async function mobDelMsg(id) {
  const myId = localStorage.getItem('mybod_user_id') || 'lian';
  const peerId = myId === 'lian' ? 'momo' : 'lian';
  const cacheKey = `mybod_inbox_${myId}_${peerId}`;
  const updated = JSON.parse(localStorage.getItem(cacheKey) || '[]').filter(m => m.id !== id);
  localStorage.setItem(cacheKey, JSON.stringify(updated));
  await fetch(`${API_BASE}/api/messages/${id}`, { method: 'DELETE', headers: mobAuthHeaders() }).catch(() => {});
  refreshMobileInbox();
}

async function refreshMobileInbox() {
  const myId = localStorage.getItem('mybod_user_id') || 'lian';
  const peerId = myId === 'lian' ? 'momo' : 'lian';
  const cacheKey = `mybod_inbox_${myId}_${peerId}`;
  const statusEl = document.getElementById('inb-peer-status');
  const warnEl = document.getElementById('inb-kv-warn');
  try {
    const [hRes, mRes] = await Promise.all([
      fetch(`${API_BASE}/api/health`),
      fetch(`${API_BASE}/api/messages?userId=${encodeURIComponent(myId)}&peerId=${encodeURIComponent(peerId)}&markRead=1`, { headers: mobAuthHeaders() })
    ]);
    if (mRes.status === 401) { logoutMobileUser(); return; }
    const hData = await hRes.json();
    const mData = await mRes.json();
    if (warnEl) warnEl.style.display = hData.kvConfigured ? 'none' : 'block';
    if (statusEl) statusEl.textContent = hData.kvConfigured ? 'E2E Encrypted • Cloud Synced' : 'Temp DB (Connect Upstash/KV)';
    const remoteMsgs = mData.messages || [];
    const localMsgs = JSON.parse(localStorage.getItem(cacheKey) || '[]');
    const byId = new Map();
    localMsgs.forEach(m => byId.set(m.id, m));
    remoteMsgs.forEach(m => byId.set(m.id, m));
    const merged = Array.from(byId.values()).sort((a, b) => (a.createdAt || '').localeCompare(b.createdAt || ''));
    localStorage.setItem(cacheKey, JSON.stringify(merged.slice(-100)));
    await renderInboxBubbles(merged, myId);
  } catch {
    if (statusEl) statusEl.textContent = 'Offline Cache • E2EE';
    const localMsgs = JSON.parse(localStorage.getItem(cacheKey) || '[]');
    await renderInboxBubbles(localMsgs, myId);
  }
}

async function sendMobileInboxMsg() {
  const myId = localStorage.getItem('mybod_user_id') || 'lian';
  const peerId = myId === 'lian' ? 'momo' : 'lian';
  const cacheKey = `mybod_inbox_${myId}_${peerId}`;
  const inp = document.getElementById('inb-msg-input');
  const plainText = (inp?.value || '').trim();
  const staged = _stagedMedia;
  if (!plainText && !staged) return;
  const replyCopy = _mobReplyTo ? { ..._mobReplyTo } : null;

  if (inp) inp.value = '';
  _mobReplyTo = null;
  const rb = document.getElementById('inb-reply-bar'); if (rb) rb.style.display = 'none';
  clearStagedMedia();

  const encText = plainText ? await mobE2eeEncryptText(plainText) : '';
  const encMedia = staged && staged.base64 ? await mobE2eeEncryptDataUrl(staged.base64) : '';
  const encReply = replyCopy ? { ...replyCopy, text: await mobE2eeEncryptText(replyCopy.text) } : null;

  const optMsg = {
    id: 'local_' + Date.now(), senderId: myId, receiverId: peerId, category: 'chat', encrypted: true,
    text: encText, mediaType: staged ? staged.type : '', mediaName: staged ? staged.name : '',
    mediaSize: staged ? staged.size : '', voiceDuration: staged ? (staged.voiceDuration || '') : '',
    localPreview: staged ? staged.base64 : '', replyTo: encReply, status: 'sending',
    createdAt: new Date().toISOString()
  };
  const localMsgs = JSON.parse(localStorage.getItem(cacheKey) || '[]');
  localMsgs.push(optMsg);
  localStorage.setItem(cacheKey, JSON.stringify(localMsgs.slice(-100)));
  await renderInboxBubbles(localMsgs, myId);

  try {
    const res = await fetch(`${API_BASE}/api/messages`, {
      method: 'POST',
      headers: mobAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        senderId: myId, receiverId: peerId, encrypted: true, text: encText,
        mediaBase64: encMedia,
        mediaName: staged ? staged.name : '',
        mediaSize: staged ? staged.size : '',
        mediaType: staged ? staged.type : '',
        voiceDuration: staged ? (staged.voiceDuration || '') : '',
        replyTo: encReply
      })
    });
    if (res.ok) {
      const data = await res.json();
      const updated = localMsgs.filter(m => m.id !== optMsg.id);
      if (data.message) updated.push(data.message);
      localStorage.setItem(cacheKey, JSON.stringify(updated.slice(-100)));
      await renderInboxBubbles(updated, myId);
    }
  } catch {
    showToast('Saved locally — will sync when online');
  }
}

// ── PROFILE PHOTO UPLOAD + PHONE NOTIFICATIONS + HIS-HER MOBILE MODULE ──
let _mobAlertTimer = null;
let _mobHhState = null;
let _mobHhSubTab = 'dates';
let _mobHhCalOffset = 0;
let _mobHhStagedGifts = [];

async function uploadMobileProfilePhoto(input) {
  const f = input.files?.[0];
  if (!f) return;
  const uid = localStorage.getItem('mybod_user_id') || '';
  if (!uid) return;
  showToast('Uploading profile photo...');
  try {
    const b64 = await mobCompressImage(f, 512, 0.85);
    const up = await fetch(`${API_BASE}/api/upload`, {
      method: 'POST', headers: mobAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ mediaBase64: b64, mediaName: `avatar_${uid}.jpg` })
    });
    const data = await up.json();
    if (!data.url) throw new Error('Upload failed');
    state.profile.avatarUrl = data.url;
    _origSaveState();
    await fetch(`${API_BASE}/api/users/${encodeURIComponent(uid)}`, {
      method: 'PUT', headers: mobAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ profile: { avatarUrl: data.url } })
    });
    renderActiveTab();
    showToast('Profile photo updated ✓');
  } catch {
    showToast('Failed to update profile photo');
  }
}

async function subscribeMobWebPush() {
  try {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) return false;
    const reg = await navigator.serviceWorker.ready;
    if (!reg || !reg.pushManager) return false;
    let sub = await reg.pushManager.getSubscription();
    if (!sub) {
      const vRes = await fetch(`${API_BASE}/api/push/vapid`, { headers: mobAuthHeaders() });
      const vData = await vRes.json();
      if (!vData.publicKey) return false;
      const b64 = vData.publicKey.replace(/-/g, '+').replace(/_/g, '/');
      const pad = b64 + '='.repeat((4 - b64.length % 4) % 4);
      const raw = atob(pad);
      const keyArr = new Uint8Array(raw.length);
      for (let i = 0; i < raw.length; i++) keyArr[i] = raw.charCodeAt(i);
      sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyArr });
    }
    await fetch(`${API_BASE}/api/push/subscribe`, {
      method: 'POST', headers: mobAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ subscription: sub })
    });
    return true;
  } catch { return false; }
}

let _mobAudioCtx = null;
function unlockMobAudio() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!_mobAudioCtx) _mobAudioCtx = new Ctx();
    if (_mobAudioCtx.state === 'suspended') _mobAudioCtx.resume().catch(() => {});
    return _mobAudioCtx;
  } catch { return null; }
}
window.addEventListener('pointerdown', unlockMobAudio, { passive: true });
window.addEventListener('touchstart', unlockMobAudio, { passive: true });

const MOB_SOUND_PRESETS = {
  messenger: { label: '💬 Messenger Pop', notes: [[1046.5, 0, 0.11, 0.28, 'sine'], [1567.98, 0.085, 0.23, 0.30, 'sine']] },
  crystal:   { label: '✨ Crystal Sparkle', notes: [[880, 0, 0.10, 0.22, 'sine'], [1174.66, 0.075, 0.11, 0.24, 'sine'], [1760, 0.15, 0.24, 0.26, 'sine']] },
  bell:      { label: '🔔 Soft Chime', notes: [[987.77, 0, 0.26, 0.26, 'sine'], [1975.53, 0.02, 0.22, 0.12, 'sine']] },
  pulse:     { label: '⚡ Gym Pulse', notes: [[739.99, 0, 0.09, 0.24, 'triangle'], [1108.73, 0.09, 0.16, 0.26, 'triangle'], [1479.98, 0.17, 0.20, 0.22, 'sine']] }
};

function getMobSoundChoice() {
  const uid = localStorage.getItem('mybod_user_id') || 'guest';
  return localStorage.getItem(`mybod_sound_choice_${uid}`) || 'messenger';
}

function getMobSoundDisplayName() {
  const uid = localStorage.getItem('mybod_user_id') || 'guest';
  const ch = getMobSoundChoice();
  if (ch === 'custom') {
    const nm = localStorage.getItem(`mybod_custom_sound_name_${uid}`) || 'Custom Audio';
    return `🎵 ${nm}`;
  }
  return (MOB_SOUND_PRESETS[ch] && MOB_SOUND_PRESETS[ch].label) || '💬 Messenger Pop';
}

function setMobSoundChoice(choice) {
  const uid = localStorage.getItem('mybod_user_id') || 'guest';
  localStorage.setItem(`mybod_sound_choice_${uid}`, choice);
  localStorage.setItem('mybod_sound_off', '0');
  playMobMessengerChime(choice);
  if (document.getElementById('sheet-backdrop')?.classList.contains('open')) openSheet('app_notif');
}

async function uploadMobCustomSound(input) {
  const f = input.files?.[0];
  if (!f) return;
  const uid = localStorage.getItem('mybod_user_id') || 'guest';
  try {
    await saveVideoBlobToDB(`notif_sound_${uid}`, f);
    localStorage.setItem(`mybod_custom_sound_name_${uid}`, f.name || 'Custom Sound');
    localStorage.setItem(`mybod_sound_choice_${uid}`, 'custom');
    localStorage.setItem('mybod_sound_off', '0');
    showToast(`Saved custom sound: ${f.name} ✓`);
    playMobMessengerChime('custom');
    if (document.getElementById('sheet-backdrop')?.classList.contains('open')) openSheet('app_notif');
  } catch {
    showToast('Could not save audio clip on device');
  }
}

function playSynthPreset(choiceKey) {
  const ctx = unlockMobAudio();
  if (!ctx) return;
  const preset = MOB_SOUND_PRESETS[choiceKey] || MOB_SOUND_PRESETS.messenger;
  try {
    const now = ctx.currentTime;
    preset.notes.forEach(([freq, offset, dur, peak, type]) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, now + offset);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.03, now + offset + dur * 0.45);
      gain.gain.setValueAtTime(0.0001, now + offset);
      gain.gain.exponentialRampToValueAtTime(peak, now + offset + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + dur + 0.02);
    });
  } catch {}
}

async function playMobMessengerChime(overrideChoice) {
  if (localStorage.getItem('mybod_sound_off') === '1') return;
  const uid = localStorage.getItem('mybod_user_id') || 'guest';
  const choice = overrideChoice || getMobSoundChoice();
  if (choice === 'custom') {
    try {
      const blob = await getVideoBlobFromDB(`notif_sound_${uid}`);
      if (blob) {
        const u = URL.createObjectURL(blob);
        const a = new Audio(u);
        a.onended = () => URL.revokeObjectURL(u);
        await a.play();
        return;
      }
    } catch {}
    playSynthPreset('messenger');
    return;
  }
  playSynthPreset(choice);
}

let _mobBannerTimer = null;
function showMobMessengerBar({ senderId, senderName, text, category }) {
  const bar = document.getElementById('mob-msg-banner');
  if (!bar) return;
  const isMomoSender = senderId === 'momo';
  const av = isMomoSender ? '/assets/momo-card.jpg' : (senderId === 'lian' ? '/assets/Lian%20in%20Black%20Tank%20Top.png' : '/assets/AppLogo.jpeg');
  const head = category === 'notification' ? `MYBOD • ${senderName || 'His-Her'}` : (senderName || 'MYBOD');
  bar.innerHTML = `
    <img src="${av}" alt="" style="width:40px;height:40px;border-radius:50%;object-fit:cover;border:2px solid var(--accent-lime);flex-shrink:0;" />
    <div style="flex:1;min-width:0;">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <strong style="font-size:13px;color:var(--accent-lime);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${mobEscHtml(head)}</strong>
        <span style="font-size:10px;opacity:0.65;">now</span>
      </div>
      <div style="font-size:12.5px;color:#FFFFFF;opacity:0.96;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px;">${mobEscHtml(text)}</div>
    </div>
    <span style="font-size:11px;font-weight:700;color:var(--accent-lime);flex-shrink:0;">Reply</span>
  `;
  bar.onclick = () => {
    bar.classList.remove('show');
    if (category === 'notification') switchTab('hisher');
    else openInboxScreen();
  };
  bar.classList.add('show');
  clearTimeout(_mobBannerTimer);
  _mobBannerTimer = setTimeout(() => bar.classList.remove('show'), 5500);
}

function updateNotifSheetStatus(htmlText) {
  const el = document.getElementById('notif-sheet-status');
  if (el) el.innerHTML = htmlText;
}

window._onAndroidNotifPermissionResult = function (granted) {
  if (granted) {
    updateNotifSheetStatus('✅ <strong>Android Notifications Active</strong> — Chime &amp; system alerts ready!');
    showMobPushNotif('MYBOD Alerts Active', 'You will hear chimes and see sender & message previews.');
  } else {
    updateNotifSheetStatus('⚠️ Android Notification permission denied — allow Notifications in Android App Info.');
  }
};

function testMobNotifWithSound() {
  unlockMobAudio();
  playMobMessengerChime();
  const uid = localStorage.getItem('mybod_user_id') || 'lian';
  const senderId = uid === 'momo' ? 'lian' : 'momo';
  const senderName = senderId === 'momo' ? 'Momo' : 'Lian';
  const sample = 'Hey! Ready for today\'s workout?';
  showMobMessengerBar({ senderId, senderName, text: sample, category: 'chat' });
  showMobPushNotif(senderName, sample, 'mybod-test-' + Date.now());
  updateNotifSheetStatus('🔔 <strong>Test Alert Fired!</strong> You should hear the Messenger chime &amp; see the top bar.');
}

function requestAndroidNotifications() {
  unlockMobAudio();
  playMobMessengerChime();
  if (window.MYBODNativeNotify) {
    try {
      window.MYBODNativeNotify.postMessage(JSON.stringify({ action: 'requestPermission' }));
      setTimeout(() => {
        showMobPushNotif('MYBOD Alerts Active', 'Texts, date plans & hydration reminders will appear here!');
        updateNotifSheetStatus('✅ <strong>Android Notifications Requested</strong> — Messenger sound &amp; tray alerts enabled.');
      }, 450);
      showToast('Android notification alerts enabled ✓');
      return;
    } catch {}
  }
  requestMobNotifications();
}

async function autoAskNotificationPermission() {
  localStorage.setItem('mybod_notif_prompted', '1');
  if (window.MYBODNativeNotify) {
    try { window.MYBODNativeNotify.postMessage(JSON.stringify({ action: 'requestPermission' })); } catch {}
    return;
  }
  if ('Notification' in window && Notification.permission === 'default') {
    try {
      const perm = await Notification.requestPermission();
      if (perm === 'granted') await subscribeMobWebPush();
    } catch {}
  }
}

async function requestMobNotifications() {
  unlockMobAudio();
  playMobMessengerChime();
  if (window.MYBODNativeNotify) {
    requestAndroidNotifications();
    return;
  }
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;
  const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);
  if ('Notification' in window) {
    try {
      const perm = await Notification.requestPermission();
      if (perm === 'granted') {
        await subscribeMobWebPush();
        const name = (state.profile && state.profile.name) || 'Athlete';
        showMobMessengerBar({ senderId: localStorage.getItem('mybod_user_id') === 'momo' ? 'lian' : 'momo', senderName: 'MYBOD Alerts Enabled', text: `Live Messenger chime & lock-screen push active for ${name}.`, category: 'chat' });
        showMobPushNotif('MYBOD Alerts Enabled', 'You will see who texted & what they sent with Messenger sound.');
        updateNotifSheetStatus('✅ <strong>Push Alerts Granted!</strong> Lock-screen push + Messenger sound active.');
        showToast('Push alerts enabled ✓');
      } else {
        updateNotifSheetStatus('⚠️ Permission was blocked. Enable <strong>Notifications → Allow</strong> in browser/phone Settings. In-app Messenger banner &amp; chime still work when open!');
        showMobMessengerBar({ senderId: 'admin', senderName: 'MYBOD Alerts', text: 'In-app Messenger sound & banner active! Allow Notifications in OS settings for lock-screen push.', category: 'chat' });
        showToast('Blocked by browser — check site/phone notification settings');
      }
    } catch {
      updateNotifSheetStatus('⚠️ Could not prompt OS push here. In-app Messenger banner &amp; sound remain active.');
    }
    return;
  }
  // Browser lacks Notification API (e.g. iPhone Safari tab before Add to Home Screen, or iOS Chrome)
  const msg = isIOS && !isStandalone
    ? 'Tap Safari Share (↑) → Add to Home Screen first, then open MYBOD from your Home Screen and tap Allow iPhone Push Alerts.'
    : 'Your current browser tab disables Web Push. Open in Chrome/Safari Home Screen App for lock-screen alerts; in-app Messenger chime & banner are active!';
  updateNotifSheetStatus(`📱 <strong>Setup Required:</strong> ${msg}`);
  showMobMessengerBar({ senderId: 'admin', senderName: 'MYBOD Sound Active', text: msg, category: 'chat' });
  showToast(isIOS && !isStandalone ? 'On iPhone: Share (↑) → Add to Home Screen first' : 'In-app Messenger sound enabled!');
}

async function showMobPushNotif(title, body, tagId) {
  if (window.MYBODNativeNotify) {
    try {
      window.MYBODNativeNotify.postMessage(JSON.stringify({ title, body }));
      return;
    } catch {}
  }
  if ('Notification' in window && Notification.permission === 'granted') {
    try {
      const reg = ('serviceWorker' in navigator) ? await navigator.serviceWorker.getRegistration() : null;
      const opts = { body, icon: '/assets/AppLogo.jpeg', badge: '/assets/AppLogo.jpeg', vibrate: [200, 80, 200], renotify: true, silent: false, tag: tagId || ('mybod-' + Date.now()) };
      if (reg && reg.showNotification) {
        await reg.showNotification(title, opts);
        return;
      }
      new Notification(title, opts);
    } catch {}
  }
}

function startMobNotifPoller() {
  clearInterval(_mobAlertTimer);
  if ('Notification' in window && Notification.permission === 'granted') subscribeMobWebPush();
  const poll = async () => {
    const myId = localStorage.getItem('mybod_user_id');
    const tok = localStorage.getItem('mybod_token');
    if (!myId || !tok) return;
    try {
      const res = await fetch(`${API_BASE}/api/messages?userId=${encodeURIComponent(myId)}`, { headers: mobAuthHeaders() });
      if (!res.ok) return;
      const data = await res.json();
      const unreadCount = (data.unreadChats || 0) + (data.unreadNotifications || 0);
      if (navigator.setAppBadge) {
        if (unreadCount > 0) navigator.setAppBadge(unreadCount).catch(() => {});
        else if (navigator.clearAppBadge) navigator.clearAppBadge().catch(() => {});
      }
      const seenKey = `mybod_mob_notified_${myId}`;
      const lastSeen = localStorage.getItem(seenKey) || '';
      const incoming = (data.messages || []).filter(m => m.receiverId === myId && (m.createdAt || '') > lastSeen);
      if (incoming.length) {
        const latest = incoming[incoming.length - 1];
        localStorage.setItem(seenKey, latest.createdAt || new Date().toISOString());
        if (lastSeen) {
          const dec = await mobE2eeDecryptText(latest.text || '');
          const mediaHint = latest.mediaType === 'image' ? '📷 Sent a photo'
            : (latest.mediaType === 'voice' ? '🎤 Sent a voice message'
            : (latest.mediaType === 'video' ? '🎥 Sent a video'
            : (latest.mediaName ? `📎 ${latest.mediaName}` : 'Sent a message')));
          const txt = (dec && dec.trim()) ? dec.trim() : mediaHint;
          const senderName = latest.senderId === 'momo' ? 'Momo' : (latest.senderId === 'lian' ? 'Lian' : latest.senderId);
          const title = latest.category === 'notification' ? `MYBOD • ${senderName}` : senderName;
          playMobMessengerChime();
          showMobMessengerBar({ senderId: latest.senderId, senderName, text: txt, category: latest.category });
          showMobPushNotif(title, txt, latest.id);
        }
      } else if (!lastSeen && (data.messages || []).length) {
        const last = data.messages[data.messages.length - 1];
        localStorage.setItem(seenKey, last.createdAt || new Date().toISOString());
      }
    } catch {}
  };
  poll();
  _mobAlertTimer = setInterval(poll, 3200);
}

function mobComputeCycleInfo(cycle) {
  const start = new Date((cycle?.lastPeriodStart || new Date().toISOString().slice(0, 10)) + 'T00:00:00');
  const len = Number(cycle?.cycleLength || 28);
  const pLen = Number(cycle?.periodLength || 5);
  const today = new Date(new Date().toISOString().slice(0, 10) + 'T00:00:00');
  const diffDays = Math.floor((today - start) / 86400000);
  const cycleDay = ((diffDays % len) + len) % len + 1;
  const daysUntilNext = len - cycleDay + 1;
  let phase = 'Follicular', tip = 'Rising energy — great for strength workouts & dates.';
  if (cycleDay <= pLen) { phase = 'Menstrual'; tip = 'Period days — extra water, warmth, comfort & rest.'; }
  else if (cycleDay >= len - 16 && cycleDay <= len - 12) { phase = 'Ovulation'; tip = 'Peak energy window — active dates & PR days.'; }
  else if (cycleDay > len - 12) { phase = 'Luteal'; tip = 'Luteal/PMS care — magnesium, hydration, gentle support.'; }
  return { start, len, pLen, cycleDay, daysUntilNext, phase, tip };
}

function mobBuildCycleCal(cycle, dates, monthOffset = 0) {
  const now = new Date();
  const vd = new Date(now.getFullYear(), now.getMonth() + monthOffset, 1);
  const y = vd.getFullYear(), m = vd.getMonth();
  const firstDow = (vd.getDay() + 6) % 7;
  const daysInM = new Date(y, m + 1, 0).getDate();
  const mLabel = vd.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const info = mobComputeCycleInfo(cycle);
  const todayIso = new Date().toISOString().slice(0, 10);
  const dateMap = new Map();
  (dates || []).forEach(d => { if (d.dateStr) dateMap.set(d.dateStr, d); });

  const cells = [];
  for (let i = 0; i < firstDow; i++) cells.push('<div></div>');
  for (let day = 1; day <= daysInM; day++) {
    const iso = `${y}-${String(m + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const cur = new Date(iso + 'T00:00:00');
    const diff = Math.floor((cur - info.start) / 86400000);
    const cDay = ((diff % info.len) + info.len) % info.len + 1;
    const isP = cDay <= info.pLen;
    const isF = cDay >= info.len - 16 && cDay <= info.len - 12;
    const hd = dateMap.get(iso);
    let bg = 'var(--bg-warm)', bd = 'var(--border-subtle)', col = 'var(--ink)';
    if (isP) { bg = '#FFE4E6'; bd = '#FDA4AF'; col = '#BE123C'; }
    else if (isF) { bg = '#EDE9FE'; bd = '#C4B5FD'; col = '#5B21B6'; }
    if (iso === todayIso) bd = 'var(--ink)';
    cells.push(`<div style="background:${bg};border:1px solid ${bd};border-radius:8px;padding:4px 2px;text-align:center;font-size:10px;color:${col};min-height:38px;"><strong>${day}</strong><div>${isP?'🩸':(isF?'✨':'')}${hd?(hd.type==='surprise'?'🎁':'💌'):''}</div></div>`);
  }
  return `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
      <button class="mini-pill-btn" style="padding:4px 10px;" onclick="_mobHhCalOffset--;renderMobHisHerTab(document.getElementById('tab-content-area'),false)">←</button>
      <strong style="font-size:12.5px;">${mLabel}</strong>
      <button class="mini-pill-btn" style="padding:4px 10px;" onclick="_mobHhCalOffset++;renderMobHisHerTab(document.getElementById('tab-content-area'),false)">→</button>
    </div>
    <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;font-size:9px;text-align:center;color:#6E6E6A;margin-bottom:4px;">
      <div>M</div><div>T</div><div>W</div><div>T</div><div>F</div><div>S</div><div>S</div>
    </div>
    <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;">${cells.join('')}</div>
    <div style="font-size:10px;color:#6E6E6A;margin-top:8px;">🩸 Period • ✨ Ovulation • 💌 Planned • 🎁 Surprise</div>
  `;
}

async function renderMobHisHerTab(area, fetchFresh = true) {
  if (!area) return;
  const uid = localStorage.getItem('mybod_user_id') || 'lian';
  const hhCacheKey = `mybod_hh_cache_${uid}`;
  if (fetchFresh || !_mobHhState) {
    const cachedRaw = localStorage.getItem(hhCacheKey);
    if (cachedRaw) {
      try { _mobHhState = JSON.parse(cachedRaw); } catch {}
    }
    if (!_mobHhState) {
      area.innerHTML = '<div class="studio-card"><p style="font-size:13px;color:#6E6E6A;">Loading His-Her...</p></div>';
    }
    if (navigator.onLine) {
      try {
        const res = await fetch(`${API_BASE}/api/his-her`, { headers: mobAuthHeaders() });
        if (res.ok) {
          _mobHhState = await res.json();
          localStorage.setItem(hhCacheKey, JSON.stringify(_mobHhState));
        }
      } catch {}
    }
    if (!_mobHhState) _mobHhState = { dates: [], privateNotes: [], cycle: {}, myMeals: {}, partnerStatus: null };
  }
  const hh = _mobHhState;
  const p = hh.partnerStatus || { id: uid==='momo'?'lian':'momo', name: uid==='momo'?'Lian':'Momo', waterMl: 0, dailyWaterTargetMl: 2500, meals: {} };
  const wPct = Math.min(100, Math.round(((p.waterMl || 0) / Math.max(1, p.dailyWaterTargetMl || 2500)) * 100));
  const myMeals = hh.myMeals || { lunch: false, dinner: false };
  const cycle = hh.cycle || {};
  const cycInfo = mobComputeCycleInfo(cycle);
  const isFemale = uid === 'momo' || state.profile.gender === 'female';

  area.innerHTML = `
    <div class="tab-head-bar">
      <div style="display:flex;align-items:center;gap:8px;">
        <button class="pill-action-btn" style="padding:6px 10px;" onclick="switchTab('home')"><i class="fa-solid fa-chevron-left"></i></button>
        <h2 class="tab-head-title">His-Her 💕</h2>
      </div>
      <button class="pill-action-btn" onclick="requestMobNotifications()"><i class="fa-solid fa-bell"></i> Alerts</button>
    </div>

    <!-- Partner Water & Meals Care Card -->
    <div class="studio-card" style="padding:14px;">
      <div class="sc-header" style="margin-bottom:6px;">
        <span class="sc-title" style="font-size:13px;">${p.name}'s Hydration &amp; Meals</span>
        <span class="sc-badge">${p.waterMl}/${p.dailyWaterTargetMl} ml (${wPct}%)</span>
      </div>
      <div style="height:8px;background:var(--bg-warm);border-radius:999px;overflow:hidden;margin-bottom:8px;">
        <div style="height:100%;width:${wPct}%;background:var(--accent-lime);"></div>
      </div>
      <div style="font-size:11.5px;color:#6E6E6A;margin-bottom:8px;">
        ${p.name}: Lunch ${p.meals?.lunch?'✓':'Pending'} • Dinner ${p.meals?.dinner?'✓':'Pending'}
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
        <button class="mini-pill-btn" onclick="sendMobPartnerReminder('${p.id}','water')">💧 Water</button>
        <button class="mini-pill-btn" onclick="sendMobPartnerReminder('${p.id}','lunch')">🥗 Lunch</button>
        <button class="mini-pill-btn" onclick="sendMobPartnerReminder('${p.id}','dinner')">🍽️ Dinner</button>
      </div>
      <div style="display:flex;gap:6px;border-top:1px solid var(--border-subtle);padding-top:8px;">
        <button class="mini-pill-btn" style="flex:1;background:${myMeals.lunch?'var(--accent-lime)':'var(--bg-warm)'};color:${myMeals.lunch?'var(--accent-ink)':'var(--ink)'};" onclick="toggleMobMeal('lunch',${!myMeals.lunch})">${myMeals.lunch?'✓ My Lunch':'Mark My Lunch'}</button>
        <button class="mini-pill-btn" style="flex:1;background:${myMeals.dinner?'var(--accent-lime)':'var(--bg-warm)'};color:${myMeals.dinner?'var(--accent-ink)':'var(--ink)'};" onclick="toggleMobMeal('dinner',${!myMeals.dinner})">${myMeals.dinner?'✓ My Dinner':'Mark My Dinner'}</button>
      </div>
    </div>

    <!-- Momo Cycle & Mood Snapshot (Visible to Both Partners under His-Her!) -->
    <div class="studio-card" style="padding:14px;background:linear-gradient(135deg,#FFF5F7 0%,#F5F3FF 100%);">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <strong style="font-size:13px;">🩸 Momo's Cycle Day ${cycInfo.cycleDay} • ${cycInfo.phase}</strong>
        <span class="sc-badge">${cycInfo.daysUntilNext}d left</span>
      </div>
      <div style="font-size:12px;margin-top:4px;">Mood: <strong>${mobEscHtml(cycle.currentMood||'Calm')}</strong> • ${cycInfo.tip}</div>
    </div>

    <!-- Section Switcher -->
    <div style="display:flex;gap:6px;margin-bottom:4px;">
      <button class="filter-pill ${_mobHhSubTab==='dates'?'active':''}" style="flex:1;" onclick="_mobHhSubTab='dates';renderMobHisHerTab(document.getElementById('tab-content-area'),false)">Dates &amp; Gifts</button>
      <button class="filter-pill ${_mobHhSubTab==='cycle'?'active':''}" style="flex:1;" onclick="_mobHhSubTab='cycle';renderMobHisHerTab(document.getElementById('tab-content-area'),false)">Cycle Cal</button>
      <button class="filter-pill ${_mobHhSubTab==='private'?'active':''}" style="flex:1;" onclick="_mobHhSubTab='private';renderMobHisHerTab(document.getElementById('tab-content-area'),false)">🔒 Private</button>
    </div>

    ${_mobHhSubTab === 'dates' ? `
      <div class="studio-card" style="padding:14px;">
        <div class="sc-title" style="font-size:13px;margin-bottom:8px;">Plan a Date &amp; Gift Ideas</div>
        <select id="mhh-type" style="width:100%;box-sizing:border-box;padding:9px;border-radius:10px;border:1px solid #DDD;margin-bottom:6px;font-size:13px;">
          <option value="planned">💌 Planned Date Proposal</option>
          <option value="surprise">🎁 Surprise Date (Lock Location &amp; Gifts)</option>
        </select>
        <input id="mhh-title" placeholder="Date title" style="width:100%;box-sizing:border-box;padding:9px;border-radius:10px;border:1px solid #DDD;margin-bottom:6px;font-size:13px;" />
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:6px;">
          <input id="mhh-date" type="date" value="${new Date().toISOString().slice(0,10)}" style="width:100%;min-width:0;box-sizing:border-box;padding:9px;border-radius:10px;border:1px solid #DDD;font-size:13px;" />
          <input id="mhh-time" type="time" value="19:30" style="width:100%;min-width:0;box-sizing:border-box;padding:9px;border-radius:10px;border:1px solid #DDD;font-size:13px;" />
        </div>
        <input id="mhh-place" placeholder="Place / Venue" style="width:100%;box-sizing:border-box;padding:9px;border-radius:10px;border:1px solid #DDD;margin-bottom:6px;font-size:13px;" />
        <input id="mhh-food" placeholder="Food / Cuisine" style="width:100%;box-sizing:border-box;padding:9px;border-radius:10px;border:1px solid #DDD;margin-bottom:6px;font-size:13px;" />
        <input id="mhh-bring" placeholder="Things to bring / Dress code" style="width:100%;box-sizing:border-box;padding:9px;border-radius:10px;border:1px solid #DDD;margin-bottom:6px;font-size:13px;" />
        <textarea id="mhh-plans" rows="2" placeholder="Date plans &amp; notes..." style="width:100%;box-sizing:border-box;padding:9px;border-radius:10px;border:1px solid #DDD;margin-bottom:6px;font-size:13px;"></textarea>
        <div style="display:flex;flex-direction:column;gap:6px;margin-bottom:10px;">
          <input id="mhh-g-name" placeholder="Gift idea" style="width:100%;box-sizing:border-box;padding:9px;border-radius:10px;border:1px solid #DDD;font-size:13px;" />
          <input id="mhh-g-url" type="url" placeholder="Buy link (https://...)" style="width:100%;box-sizing:border-box;padding:9px;border-radius:10px;border:1px solid #DDD;font-size:13px;" />
        </div>
        <button class="ob-continue-btn" style="width:100%;" onclick="saveMobHisHerDate()">Save Date &amp; Notify Partner →</button>
      </div>

      ${(hh.dates || []).map(d => {
        const isCreator = d.creatorId === uid;
        const locked = d.type === 'surprise' && !d.revealed && !isCreator;
        return `
          <div class="studio-card" style="padding:14px;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <strong style="font-size:14px;">${d.type==='surprise'?'🎁 ':'💌 '}${mobEscHtml(d.title)}</strong>
              <span class="sc-badge">${d.dateStr} ${d.timeStr}</span>
            </div>
            ${locked
              ? `<div style="font-size:12px;color:#6E6E6A;margin-top:6px;">🔒 Secret spot &amp; gifts locked until reveal.${d.attireOrBring ? `<br>Bring/Wear: <strong>${mobEscHtml(d.attireOrBring)}</strong>` : ''}</div>`
              : `<div style="font-size:12px;margin-top:6px;line-height:1.45;">
                  ${d.place ? `<div>📍 ${mobEscHtml(d.place)}</div>` : ''}
                  ${d.food ? `<div>🍽️ ${mobEscHtml(d.food)}</div>` : ''}
                  ${d.attireOrBring ? `<div>🎒 ${mobEscHtml(d.attireOrBring)}</div>` : ''}
                  ${d.plans ? `<div>📝 ${mobEscHtml(d.plans)}</div>` : ''}
                  ${(d.gifts||[]).map(g => g.url ? `<div style="margin-top:4px;"><a href="${mobEscHtml(g.url)}" target="_blank" style="font-weight:700;color:var(--ink);">🎁 ${mobEscHtml(g.title)} ↗</a></div>` : `<div>🎁 ${mobEscHtml(g.title)}</div>`).join('')}
                 </div>`
            }
            <div style="display:flex;gap:6px;margin-top:8px;">
              ${!isCreator && d.status === 'proposed' ? `<button class="mini-pill-btn" style="background:var(--accent-lime);color:var(--accent-ink);" onclick="mobHhDateAction('${d.id}',{status:'accepted'})">Accept 💕</button>` : ''}
              ${isCreator && d.type === 'surprise' && !d.revealed ? `<button class="mini-pill-btn" onclick="mobHhDateAction('${d.id}',{revealed:true})">Reveal 🎁</button>` : ''}
              ${isCreator ? `<button class="mini-pill-btn" style="background:#FEE2E2;color:#DC2626;" onclick="delMobHhDate('${d.id}')">Delete</button>` : ''}
            </div>
          </div>
        `;
      }).join('')}
    ` : (_mobHhSubTab === 'cycle' ? `
      <div class="studio-card" style="padding:14px;">
        ${mobBuildCycleCal(cycle, hh.dates, _mobHhCalOffset)}
      </div>
      ${isFemale ? `
        <div class="studio-card" style="padding:14px;">
          <div class="sc-title" style="font-size:13px;margin-bottom:8px;">Log Cycle &amp; Period Mood</div>
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-bottom:8px;">
            <div><label style="font-size:10px;color:#6E6E6A;">Last Start</label><input id="mcyc-start" type="date" value="${cycle.lastPeriodStart||''}" style="width:100%;padding:7px;border-radius:8px;border:1px solid #DDD;font-size:12px;" /></div>
            <div><label style="font-size:10px;color:#6E6E6A;">Cycle Len</label><input id="mcyc-len" type="number" value="${cycle.cycleLength||28}" style="width:100%;padding:7px;border-radius:8px;border:1px solid #DDD;font-size:12px;" /></div>
            <div><label style="font-size:10px;color:#6E6E6A;">Period</label><input id="mcyc-plen" type="number" value="${cycle.periodLength||5}" style="width:100%;padding:7px;border-radius:8px;border:1px solid #DDD;font-size:12px;" /></div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px;">
            <select id="mcyc-mood" style="padding:8px;border-radius:8px;border:1px solid #DDD;font-size:12px;">
              ${['Happy','Calm','Sensitive','Tired','Crampy','Bloated','Energetic','Need Hugs'].map(m => `<option ${cycle.currentMood===m?'selected':''}>${m}</option>`).join('')}
            </select>
            <select id="mcyc-flow" style="padding:8px;border-radius:8px;border:1px solid #DDD;font-size:12px;"><option>None</option><option>Light</option><option>Medium</option><option>Heavy</option></select>
          </div>
          <input id="mcyc-note" placeholder="Symptoms or mood note..." style="width:100%;padding:9px;border-radius:10px;border:1px solid #DDD;margin-bottom:8px;font-size:12.5px;" />
          <button class="ob-continue-btn" style="width:100%;" onclick="saveMobHisHerCycle()">Save Cycle &amp; Mood ✓</button>
        </div>
      ` : ''}
      <div class="studio-card" style="padding:14px;">
        <div class="sc-title" style="font-size:13px;margin-bottom:6px;">Recent Period Mood Log</div>
        ${(cycle.moodHistory||[]).length ? (cycle.moodHistory||[]).map(x => `<div style="padding:6px 0;border-bottom:1px solid var(--border-subtle);font-size:12px;"><strong>${x.date}</strong> • ${mobEscHtml(x.mood)} (${mobEscHtml(x.flow)}) ${x.note ? `<div style="color:#6E6E6A;">${mobEscHtml(x.note)}</div>`:''}</div>`).join('') : '<div style="font-size:12px;color:#6E6E6A;">No logs yet.</div>'}
      </div>
    ` : `
      <div class="studio-card" style="padding:14px;">
        <div class="sc-title" style="font-size:13px;margin-bottom:4px;">🔒 My Private Calendar, Notes &amp; Photos</div>
        <p style="font-size:11px;color:#6E6E6A;margin-bottom:8px;">Only visible to your account. Partner cannot see these.</p>
        <input id="mpriv-date" type="date" value="${new Date().toISOString().slice(0,10)}" style="width:100%;padding:8px;border-radius:10px;border:1px solid #DDD;margin-bottom:6px;font-size:13px;" />
        <input id="mpriv-title" placeholder="Private title / calendar reminder" style="width:100%;padding:9px;border-radius:10px;border:1px solid #DDD;margin-bottom:6px;font-size:13px;" />
        <textarea id="mpriv-note" rows="2" placeholder="Private personal notes..." style="width:100%;padding:9px;border-radius:10px;border:1px solid #DDD;margin-bottom:6px;font-size:13px;"></textarea>
        <input id="mpriv-img" type="file" accept="image/*" style="margin-bottom:8px;font-size:12px;" />
        <button class="ob-continue-btn" style="width:100%;" onclick="saveMobHisHerPrivate()">Save Privately 🔒</button>
      </div>
      ${(hh.privateNotes || []).map(n => `
        <div class="studio-card" style="padding:14px;">
          <div style="display:flex;justify-content:space-between;"><strong>${mobEscHtml(n.title)}</strong><span class="sc-badge">${n.dateStr}</span></div>
          ${n.note ? `<p style="font-size:12px;margin-top:4px;">${mobEscHtml(n.note)}</p>` : ''}
          ${n.imageUrl ? `<img src="${mobAuthMediaUrl(n.imageUrl)}" style="max-width:100%;border-radius:10px;margin-top:8px;" />` : ''}
          <button class="mini-pill-btn" style="background:#FEE2E2;color:#DC2626;margin-top:8px;" onclick="delMobHhPrivate('${n.id}')">Delete</button>
        </div>
      `).join('')}
    `)}
  `;
}

async function saveMobHisHerDate() {
  const gN = document.getElementById('mhh-g-name')?.value.trim();
  const gU = document.getElementById('mhh-g-url')?.value.trim();
  const gifts = gN ? [{ title: gN, url: gU || '', bought: false }] : [];
  const res = await fetch(`${API_BASE}/api/his-her/dates`, {
    method: 'POST', headers: mobAuthHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({
      type: document.getElementById('mhh-type').value,
      title: document.getElementById('mhh-title').value.trim(),
      dateStr: document.getElementById('mhh-date').value,
      timeStr: document.getElementById('mhh-time').value,
      place: document.getElementById('mhh-place').value.trim(),
      food: document.getElementById('mhh-food').value.trim(),
      attireOrBring: document.getElementById('mhh-bring').value.trim(),
      plans: document.getElementById('mhh-plans').value.trim(),
      gifts
    })
  });
  if (res.ok) { showToast('Date saved & partner notified 💕'); renderMobHisHerTab(document.getElementById('tab-content-area'), true); }
}

async function mobHhDateAction(id, patch) {
  await fetch(`${API_BASE}/api/his-her/dates/${id}`, { method: 'PUT', headers: mobAuthHeaders({ 'Content-Type': 'application/json' }), body: JSON.stringify(patch) });
  renderMobHisHerTab(document.getElementById('tab-content-area'), true);
}

async function delMobHhDate(id) {
  await fetch(`${API_BASE}/api/his-her/dates/${id}`, { method: 'DELETE', headers: mobAuthHeaders() });
  renderMobHisHerTab(document.getElementById('tab-content-area'), true);
}

async function saveMobHisHerPrivate() {
  const f = document.getElementById('mpriv-img')?.files?.[0];
  const b64 = f ? await mobCompressImage(f, 1280, 0.8) : '';
  const res = await fetch(`${API_BASE}/api/his-her/private`, {
    method: 'POST', headers: mobAuthHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({
      dateStr: document.getElementById('mpriv-date').value,
      title: document.getElementById('mpriv-title').value.trim() || 'Private Note',
      note: document.getElementById('mpriv-note').value.trim(),
      mediaBase64: b64, mediaName: f ? f.name : ''
    })
  });
  if (res.ok) { showToast('Saved privately 🔒'); renderMobHisHerTab(document.getElementById('tab-content-area'), true); }
}

async function delMobHhPrivate(id) {
  await fetch(`${API_BASE}/api/his-her/private/${id}`, { method: 'DELETE', headers: mobAuthHeaders() });
  renderMobHisHerTab(document.getElementById('tab-content-area'), true);
}

async function saveMobHisHerCycle() {
  const res = await fetch(`${API_BASE}/api/his-her/cycle`, {
    method: 'PUT', headers: mobAuthHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({
      lastPeriodStart: document.getElementById('mcyc-start').value,
      cycleLength: +document.getElementById('mcyc-len').value || 28,
      periodLength: +document.getElementById('mcyc-plen').value || 5,
      currentMood: document.getElementById('mcyc-mood').value,
      logEntry: {
        date: new Date().toISOString().slice(0, 10),
        mood: document.getElementById('mcyc-mood').value,
        flow: document.getElementById('mcyc-flow').value,
        note: document.getElementById('mcyc-note').value.trim()
      }
    })
  });
  if (res.ok) { showToast('Cycle & mood saved ✓'); renderMobHisHerTab(document.getElementById('tab-content-area'), true); }
}

async function toggleMobMeal(meal, done) {
  await fetch(`${API_BASE}/api/his-her/meals`, { method: 'POST', headers: mobAuthHeaders({ 'Content-Type': 'application/json' }), body: JSON.stringify({ [meal]: done }) });
  renderMobHisHerTab(document.getElementById('tab-content-area'), true);
}

async function sendMobPartnerReminder(targetId, kind) {
  const res = await fetch(`${API_BASE}/api/his-her/remind`, { method: 'POST', headers: mobAuthHeaders({ 'Content-Type': 'application/json' }), body: JSON.stringify({ targetId, kind }) });
  if (res.ok) showToast(`Sent ${kind} push reminder!`);
}

const MYBOD_CLIENT_VERSION = '3.1.0';
let _wrTimer = null;

function showWelcomeReadyThenDashboard(isFemale, name, afterSplashMs = 1550) {
  clearTimeout(_wrTimer);
  const startWelcome = () => {
    const scr = document.getElementById('welcome-ready-screen');
    if (!scr) { goScreen('main-shell'); renderActiveTab(); return; }
    scr.classList.remove('leaving');
    const port = document.getElementById('wr-portrait');
    if (port) port.src = isFemale ? '/assets/momo-welcome.png' : '/assets/lian-welcome.png';
    const hi = document.getElementById('wr-hi');
    if (hi) hi.textContent = `Hey ${name || (isFemale ? 'Momo' : 'Lian')},`;
    const pill = document.getElementById('wr-split-pill');
    if (pill && typeof getTodayPlanInfo === 'function') {
      const info = getTodayPlanInfo();
      pill.textContent = `Today: ${info.label}`;
    }
    goScreen('welcome-ready-screen');
  };
  if (afterSplashMs > 0) _wrTimer = setTimeout(startWelcome, afterSplashMs);
  else startWelcome();
}

function finishWelcomeReady() {
  clearTimeout(_wrTimer);
  unlockMobAudio();
  const scr = document.getElementById('welcome-ready-screen');
  if (scr && scr.classList.contains('active')) {
    scr.classList.add('leaving');
    setTimeout(() => {
      scr.classList.remove('leaving');
      goScreen('main-shell');
      renderActiveTab();
      if (localStorage.getItem('mybod_notif_prompted') !== '1') {
        setTimeout(() => {
          if (window.MYBODNativeNotify || ('Notification' in window && Notification.permission === 'default')) {
            openSheet('app_notif');
          }
        }, 700);
      }
    }, 380);
  }
}

// ── 24/7 STEP COUNTER (ANDROID HARDWARE BRIDGE + LIVE MOTION PEDOMETER) ──
let _mobMotionAttached = false;
let _mobNativeStepsAvail = false;
let _mobNativeStepsTimer = null;
let _mobLastPeakAt = 0;
let _mobSmoothAccel = 9.8;

function isMob247StepsActive() {
  return Boolean(_mobNativeStepsAvail || localStorage.getItem('mybod_steps_247') === '1');
}

function updateStepsDisplayLive() {
  const steps = Number(getTodayLog().steps || 0);
  const el1 = document.getElementById('mob-home-steps-val');
  if (el1) el1.textContent = steps.toLocaleString();
  const el2 = document.getElementById('mob-live-steps-count');
  if (el2) el2.textContent = steps.toLocaleString();
}

window._onNativeStepsUpdate = function (steps, available) {
  _mobNativeStepsAvail = Boolean(available);
  const s = Math.max(0, parseInt(steps, 10) || 0);
  const log = getTodayLog();
  if (s > (log.steps || 0)) {
    log.steps = s;
    saveState();
    updateStepsDisplayLive();
  }
};

function startMobMotionPedometer() {
  if (_mobMotionAttached || typeof window.DeviceMotionEvent === 'undefined') return;
  _mobMotionAttached = true;
  let lastSaveAt = 0;
  window.addEventListener('devicemotion', (ev) => {
    if (localStorage.getItem('mybod_steps_247') !== '1') return;
    const acc = ev.accelerationIncludingGravity;
    if (!acc || (acc.x === null && acc.y === null && acc.z === null)) return;
    const mag = Math.sqrt((acc.x || 0) ** 2 + (acc.y || 0) ** 2 + (acc.z || 0) ** 2);
    _mobSmoothAccel = _mobSmoothAccel * 0.85 + mag * 0.15;
    const delta = mag - _mobSmoothAccel;
    const now = Date.now();
    if (delta > 1.35 && delta < 14 && (now - _mobLastPeakAt) > 300) {
      _mobLastPeakAt = now;
      const log = getTodayLog();
      log.steps = (Number(log.steps) || 0) + 1;
      updateStepsDisplayLive();
      if (now - lastSaveAt > 6000) {
        lastSaveAt = now;
        saveState();
      }
    }
  });
}

function initMobStepCounter() {
  if (window.MYBODNativeSteps) {
    try { window.MYBODNativeSteps.postMessage(JSON.stringify({ action: 'getSteps' })); } catch {}
    clearInterval(_mobNativeStepsTimer);
    _mobNativeStepsTimer = setInterval(() => {
      try { window.MYBODNativeSteps.postMessage(JSON.stringify({ action: 'getSteps' })); } catch {}
    }, 10000);
  }
  if (localStorage.getItem('mybod_steps_247') === '1') {
    startMobMotionPedometer();
  }
}

async function toggleMob247Steps() {
  if (window.MYBODNativeSteps) {
    try {
      window.MYBODNativeSteps.postMessage(JSON.stringify({ action: 'requestPermission' }));
      localStorage.setItem('mybod_steps_247', '1');
      initMobStepCounter();
      showToast('Android 24/7 hardware step counter active ✓');
      renderActiveTab();
      return;
    } catch {}
  }
  const cur = localStorage.getItem('mybod_steps_247') === '1';
  if (cur) {
    localStorage.setItem('mybod_steps_247', '0');
    showToast('24/7 step pedometer paused');
    renderActiveTab();
    return;
  }
  if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
    try {
      const res = await DeviceMotionEvent.requestPermission();
      if (res !== 'granted') {
        showToast('Motion permission denied — enable Motion & Fitness in iOS Settings');
        return;
      }
    } catch {}
  }
  localStorage.setItem('mybod_steps_247', '1');
  startMobMotionPedometer();
  showToast('24/7 step counter enabled ✓');
  renderActiveTab();
}

function addQuickSteps(delta) {
  const l = getTodayLog();
  l.steps = Math.max(0, (Number(l.steps) || 0) + delta);
  saveState();
  renderActiveTab();
  showToast(`+${delta} steps (${l.steps.toLocaleString()} today)`);
}

// ── GYM ATTENDANCE CALENDAR + ABSENCE REASONS & REMARKS ──
const ABSENCE_REASONS = ['Sick', 'Weak', 'Office Overtime', 'Personal', 'Mood', 'Others'];
let _mobAttCalOffset = 0;
let _mobAttSelDate = todayISO();

function setMobAttendance(dateIso, status, reason = '') {
  if (!state.attendanceLogs) state.attendanceLogs = {};
  const prev = state.attendanceLogs[dateIso] || {};
  state.attendanceLogs[dateIso] = {
    status,
    reason: status === 'absent' ? (reason || prev.reason || 'Others') : '',
    remarks: prev.remarks || '',
    updatedAt: new Date().toISOString()
  };
  saveState();
  renderActiveTab();
  showToast(status === 'present' ? `Marked Present on ${dateIso} ✓` : `Marked Absent (${reason || prev.reason || 'Others'})`);
}

function saveMobAttRemarks(dateIso) {
  if (!state.attendanceLogs) state.attendanceLogs = {};
  const remarks = (document.getElementById('mob-att-remarks')?.value || '').trim();
  const prev = state.attendanceLogs[dateIso] || {};
  const hasWorkout = (state.workoutLogs || []).some(l => l.date === dateIso);
  state.attendanceLogs[dateIso] = {
    status: prev.status || (hasWorkout ? 'present' : 'absent'),
    reason: prev.status === 'absent' ? (prev.reason || 'Others') : (prev.reason || ''),
    remarks,
    updatedAt: new Date().toISOString()
  };
  saveState();
  renderActiveTab();
  showToast('Attendance remarks saved ✓');
}

function renderMobAttendanceCard() {
  const att = state.attendanceLogs || {};
  const workoutDates = new Set((state.workoutLogs || []).map(l => l.date));
  const now = new Date();
  const view = new Date(now.getFullYear(), now.getMonth() + _mobAttCalOffset, 1);
  const y = view.getFullYear();
  const m = view.getMonth();
  const ymPrefix = `${y}-${String(m + 1).padStart(2, '0')}`;
  const firstDow = (view.getDay() + 6) % 7;
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const monthTitle = view.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const todayStr = todayISO();

  let presentMonth = 0, absentMonth = 0;
  const monthReasons = {};
  const cells = [];
  for (let i = 0; i < firstDow; i++) cells.push('<div></div>');
  for (let d = 1; d <= daysInMonth; d++) {
    const iso = `${ymPrefix}-${String(d).padStart(2, '0')}`;
    const rec = att[iso];
    const worked = workoutDates.has(iso);
    const status = (rec && rec.status) || (worked ? 'present' : '');
    if (status === 'present') presentMonth++;
    if (status === 'absent') {
      absentMonth++;
      const rs = (rec && rec.reason) || 'Others';
      monthReasons[rs] = (monthReasons[rs] || 0) + 1;
    }
    const isSel = iso === _mobAttSelDate;
    const isToday = iso === todayStr;
    let bg = 'var(--bg-warm)', bd = 'var(--border-subtle)', col = 'var(--ink)', icon = '';
    if (status === 'present') { bg = '#ECFDF5'; bd = '#34D399'; col = '#065F46'; icon = '✓'; }
    else if (status === 'absent') { bg = '#FEF2F2'; bd = '#F87171'; col = '#991B1B'; icon = '✕'; }
    if (isSel) bd = '#171717';
    cells.push(`
      <div onclick="_mobAttSelDate='${iso}';renderActiveTab()"
           style="cursor:pointer;background:${bg};border:${isSel ? '2px' : '1px'} solid ${bd};border-radius:10px;padding:4px 2px;min-height:40px;text-align:center;color:${col};font-size:10.5px;${isToday ? 'box-shadow:inset 0 -2px 0 var(--accent-strong);' : ''}">
        <div style="font-weight:${isToday || isSel ? '800' : '600'};">${d}</div>
        <div style="font-size:10px;line-height:1.1;">${icon || '·'}</div>
      </div>
    `);
  }

  const selRec = att[_mobAttSelDate] || {};
  const selWorked = workoutDates.has(_mobAttSelDate);
  const selStatus = selRec.status || (selWorked ? 'present' : 'unmarked');

  return `
    <div class="studio-card">
      <div class="sc-header" style="margin-bottom:8px;">
        <div>
          <span class="sc-title"><i class="fa-regular fa-calendar-check"></i> Gym Attendance Calendar</span>
          <div style="font-size:11px;color:var(--text-secondary);margin-top:2px;">Present: <strong>${presentMonth}d</strong> • Absent: <strong>${absentMonth}d</strong></div>
        </div>
        <div style="display:flex;gap:4px;align-items:center;">
          <button class="mini-pill-btn" style="padding:4px 8px;" onclick="_mobAttCalOffset--;renderActiveTab()">←</button>
          <span style="font-size:11px;font-weight:700;">${monthTitle}</span>
          <button class="mini-pill-btn" style="padding:4px 8px;" onclick="_mobAttCalOffset++;renderActiveTab()">→</button>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center;font-size:10px;font-weight:700;color:var(--text-secondary);margin-bottom:4px;">
        <div>M</div><div>T</div><div>W</div><div>T</div><div>F</div><div>S</div><div>S</div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin-bottom:12px;">${cells.join('')}</div>

      <div style="background:var(--bg-warm);border-radius:14px;padding:11px 12px;border:1px solid var(--border-subtle);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;gap:6px;flex-wrap:wrap;">
          <strong style="font-size:12.5px;">Date: ${_mobAttSelDate}</strong>
          <span class="sc-badge" style="background:${selStatus === 'present' ? '#16A34A' : (selStatus === 'absent' ? '#DC2626' : '#E5E7EB')};color:${selStatus === 'unmarked' ? '#374151' : '#FFFFFF'};">
            ${selStatus === 'present' ? '✓ Attended' : (selStatus === 'absent' ? `✕ Absent • ${selRec.reason || 'Others'}` : 'Not Marked')}
          </span>
        </div>
        <div class="pill-btn-row" style="gap:6px;margin-bottom:8px;">
          <button class="mini-pill-btn" style="padding:6px 12px;font-size:11.5px;${selStatus === 'present' ? 'background:#16A34A;color:#FFFFFF;' : 'background:var(--accent-lime);color:var(--accent-ink);'}" onclick="setMobAttendance('${_mobAttSelDate}','present')">✓ Present / Gym</button>
          <button class="mini-pill-btn" style="padding:6px 12px;font-size:11.5px;${selStatus === 'absent' ? 'background:#DC2626;color:#FFFFFF;' : ''}" onclick="setMobAttendance('${_mobAttSelDate}','absent','${mobEscHtml(selRec.reason || 'Others')}')">✕ Absent</button>
        </div>
        <div style="font-size:10.5px;font-weight:700;color:var(--text-secondary);margin-bottom:5px;">ABSENCE REASON:</div>
        <div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:9px;">
          ${ABSENCE_REASONS.map(r => {
            const active = selStatus === 'absent' && selRec.reason === r;
            return `<button class="mini-pill-btn" style="padding:5px 10px;font-size:11px;${active ? 'background:#DC2626;color:#FFFFFF;' : ''}" onclick="setMobAttendance('${_mobAttSelDate}','absent','${r}')">${r}</button>`;
          }).join('')}
        </div>
        <div style="display:flex;gap:6px;">
          <input id="mob-att-remarks" type="text" value="${mobEscHtml(selRec.remarks || '')}" placeholder="Remarks (e.g., Overtime shift, knee soreness...)"
                 style="flex:1;padding:8px 10px;border-radius:10px;border:1px solid var(--border-subtle);background:#FFF;font-size:12px;" />
          <button class="mini-pill-btn" style="padding:8px 12px;background:var(--dark-pill);color:#FFF;" onclick="saveMobAttRemarks('${_mobAttSelDate}')">Save</button>
        </div>
      </div>
    </div>
  `;
}

// ── YEAR-END WRAP UP PAGE (FUN FACTS, CURLS, SKIPPED LEG DAYS, WATER, STEPS, BURN) ──
let _mobWrappedYear = new Date().getFullYear();

function computeMobYearWrapped(targetYear = _mobWrappedYear) {
  const yrStr = String(targetYear);
  const bw = Number((state.measurements && state.measurements.weight) || 70);
  const wLogs = (state.workoutLogs || []).filter(l => (l.date || '').startsWith(yrStr));
  const dLogs = state.dailyLogs || {};
  const att = state.attendanceLogs || {};
  const sched = state.schedule || [];

  const workoutDates = new Set();
  const legDatesDone = new Set();
  const monthlyGymDays = Array(12).fill(0);
  const dowCounts = Array(7).fill(0);
  let totalKcalBurned = 0, totalGymSec = 0, totalVolumeKg = 0;
  let bicepCurlReps = 0, bicepCurlSets = 0, bicepCurlKg = 0;
  let maxWeightKg = 0, maxWeightEx = '—';
  const exSetsCount = {};

  wLogs.forEach(l => {
    const dt = l.date || '';
    if (dt) workoutDates.add(dt);
    totalKcalBurned += estimateMobLogBurnKcal(l, bw);
    totalGymSec += estimateMobLogDurationSec(l);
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

  const sortedPresent = [...presentDates].sort();
  let longestStreak = sortedPresent.length ? 1 : 0, curStreak = sortedPresent.length ? 1 : 0;
  for (let i = 1; i < sortedPresent.length; i++) {
    const prev = new Date(sortedPresent[i - 1] + 'T00:00:00');
    const cur = new Date(sortedPresent[i] + 'T00:00:00');
    if (Math.round((cur - prev) / 86400000) <= 2) { curStreak++; if (curStreak > longestStreak) longestStreak = curStreak; }
    else curStreak = 1;
  }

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
      if (legWeekdays.has((d.getDay() + 6) % 7)) {
        legDaysScheduled++;
        const iso = d.toISOString().slice(0, 10);
        if (!legDatesDone.has(iso) && !(att[iso] && att[iso].status === 'present')) legDaysSkipped++;
      }
    }
  }

  let totalWaterMl = 0, totalSteps = 0, totalFoodKcal = 0, sleepSum = 0, sleepDays = 0;
  Object.entries(dLogs).forEach(([dt, dl]) => {
    if (!dt.startsWith(yrStr) || !dl) return;
    totalWaterMl += Number(dl.waterMl || 0);
    totalSteps += Number(dl.steps || 0);
    totalFoodKcal += Number(dl.calories || 0);
    if (Number(dl.sleepHrs || 0) > 0) { sleepSum += Number(dl.sleepHrs); sleepDays++; }
  });

  const topEx = Object.entries(exSetsCount).sort((a, b) => b[1] - a[1])[0] || ['None yet', 0];
  const topAbs = Object.entries(reasonCounts).sort((a, b) => b[1] - a[1])[0] || null;
  const dowNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const bestDow = dowCounts.reduce((best, val, idx, arr) => val > arr[best] ? idx : best, 0);

  return {
    year: Number(targetYear),
    gymDaysTotal: presentDates.size,
    absentCount,
    topAbsenceReason: topAbs ? `${topAbs[0]} (${topAbs[1]}x)` : 'Zero missed!',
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
    maxWeightEx,
    favoriteExercise: topEx[0],
    favoriteExerciseSets: topEx[1],
    avgSleepHrs: sleepDays ? +(sleepSum / sleepDays).toFixed(1) : 0,
    longestStreak,
    favoriteDay: presentDates.size ? dowNames[bestDow] : '—',
    monthlyGymDays
  };
}

function renderMobWrappedTab(area) {
  const curYr = new Date().getFullYear();
  const years = [...new Set([curYr, curYr - 1, ...(state.workoutLogs || []).map(l => parseInt((l.date || '').slice(0, 4), 10)).filter(Boolean)])].sort((a, b) => b - a);
  const w = computeMobYearWrapped(_mobWrappedYear);
  const gymHrs = Math.floor(w.totalGymMin / 60);
  const gymRemM = w.totalGymMin % 60;
  const maxMo = Math.max(4, ...w.monthlyGymDays);
  const mLabels = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
  const waterBottles = Math.round(w.totalWaterLiters * 2);
  const pizzaSlices = Math.round(w.totalKcalBurned / 285);
  const elephants = +(w.totalVolumeKg / 5000).toFixed(1);

  area.innerHTML = `
    <div class="tab-head-bar">
      <div style="display:flex;align-items:center;gap:8px;">
        <button class="pill-action-btn" style="padding:6px 10px;" onclick="switchTab('progress')"><i class="fa-solid fa-chevron-left"></i></button>
        <h2 class="tab-head-title">Year-End Wrap Up</h2>
      </div>
      <div style="display:flex;gap:4px;">
        ${years.map(yr => `<button class="mini-pill-btn" style="padding:5px 10px;font-size:11px;${yr === w.year ? 'background:var(--accent-lime);color:var(--accent-ink);' : ''}" onclick="_mobWrappedYear=${yr};renderActiveTab()">${yr}</button>`).join('')}
      </div>
    </div>

    <div class="studio-card lime" style="padding:18px;text-align:center;">
      <div style="font-size:11px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;">${w.year} MYBOD REWIND</div>
      <div style="font-size:34px;font-weight:800;letter-spacing:-1px;margin:4px 0;">${w.gymDaysTotal} Days in the Gym</div>
      <div style="font-size:12.5px;opacity:0.88;">
        ${w.totalSets} sets logged • ${gymHrs}h ${gymRemM}m lifting • Longest streak: <strong>${w.longestStreak} days</strong>
      </div>
    </div>

    <div class="two-col">
      <div class="studio-card">
        <div style="font-size:11.5px;color:#6E6E6A;font-weight:700;">🔥 CALORIES BURNED</div>
        <div style="font-size:26px;font-weight:800;margin:4px 0;color:#EA580C;">${w.totalKcalBurned.toLocaleString()} <span style="font-size:12px;">kcal</span></div>
        <div style="font-size:11px;color:#6E6E6A;">~${pizzaSlices} slices of pizza incinerated 🍕</div>
      </div>
      <div class="studio-card">
        <div style="font-size:11.5px;color:#6E6E6A;font-weight:700;">💧 LOGGED WATER</div>
        <div style="font-size:26px;font-weight:800;margin:4px 0;color:#0284C7;">${w.totalWaterLiters.toLocaleString()} <span style="font-size:12px;">L</span></div>
        <div style="font-size:11px;color:#6E6E6A;">~${waterBottles.toLocaleString()} half-liter bottles 🚰</div>
      </div>
    </div>

    <div class="two-col">
      <div class="studio-card">
        <div style="font-size:11.5px;color:#6E6E6A;font-weight:700;">👟 TOTAL STEPS</div>
        <div style="font-size:24px;font-weight:800;margin:4px 0;">${w.totalSteps.toLocaleString()}</div>
        <div style="font-size:11px;color:#6E6E6A;">${w.stepsKm} km (~${(w.stepsKm / 42.195).toFixed(2)} marathons)</div>
      </div>
      <div class="studio-card">
        <div style="font-size:11.5px;color:#6E6E6A;font-weight:700;">💪 TOTAL BICEP CURLS</div>
        <div style="font-size:24px;font-weight:800;margin:4px 0;">${w.bicepCurlReps.toLocaleString()} <span style="font-size:12px;">reps</span></div>
        <div style="font-size:11px;color:#6E6E6A;">${w.bicepCurlSets} sets • ${w.bicepCurlKg.toLocaleString()} kg curled</div>
      </div>
    </div>

    <div class="studio-card dark">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
        <span style="font-size:12px;font-weight:800;">🦵 LEG DAYS SKIPPED</span>
        <span class="sc-badge" style="background:${w.legDaysSkipped === 0 ? '#16A34A' : '#F97316'};color:#FFF;">${w.legDaysCompleted} Done</span>
      </div>
      <div style="font-size:28px;font-weight:800;">${w.legDaysSkipped} <span style="font-size:13px;font-weight:500;opacity:0.8;">skipped out of ${w.legDaysScheduled} scheduled</span></div>
      <div style="font-size:11.5px;opacity:0.82;margin-top:4px;">
        ${w.legDaysSkipped === 0 ? '🏆 Zero leg days skipped — certified Quadzilla!' : 'Leg press is calling your name next week 👀'}
      </div>
    </div>

    <div class="studio-card">
      <div class="sc-header" style="margin-bottom:8px;">
        <span class="sc-title">12-Month Gym Consistency</span>
        <span class="sc-badge">${w.favoriteDay}s Best</span>
      </div>
      <div style="display:grid;grid-template-columns:repeat(12,1fr);gap:4px;align-items:end;height:78px;padding:8px 6px 4px;background:var(--bg-warm);border-radius:12px;">
        ${w.monthlyGymDays.map((cnt, idx) => {
          const h = cnt > 0 ? Math.max(8, Math.round((cnt / maxMo) * 48)) : 4;
          return `<div style="display:flex;flex-direction:column;align-items:center;gap:2px;">
            <span style="font-size:8.5px;color:#6E6E6A;">${cnt || ''}</span>
            <div style="width:100%;height:${h}px;border-radius:4px;background:${cnt > 0 ? 'var(--accent-strong)' : '#E5E7EB'};"></div>
            <span style="font-size:9px;font-weight:700;">${mLabels[idx]}</span>
          </div>`;
        }).join('')}
      </div>
    </div>

    <div class="studio-card">
      <div class="sc-title" style="margin-bottom:8px;"><i class="fa-solid fa-star" style="color:var(--accent-strong);"></i> ${w.year} Fun Facts</div>
      <div style="display:flex;flex-direction:column;gap:8px;font-size:12.5px;">
        <div class="record-row"><span>🏋️ Total Weight Lifted</span><strong>${w.totalVolumeKg.toLocaleString()} kg (~${elephants} elephants 🐘)</strong></div>
        <div class="record-row"><span>🏆 Heaviest Lift PR</span><strong>${w.maxWeightKg} kg (${mobEscHtml(w.maxWeightEx)})</strong></div>
        <div class="record-row"><span>❤️ Favorite Exercise</span><strong>${mobEscHtml(w.favoriteExercise)} (${w.favoriteExerciseSets} sets)</strong></div>
        <div class="record-row"><span>😴 Average Sleep Logged</span><strong>${w.avgSleepHrs} hrs / night</strong></div>
        <div class="record-row"><span>🤒 Top Absence Reason</span><strong>${mobEscHtml(w.topAbsenceReason)} (${w.absentCount} absent)</strong></div>
      </div>
    </div>
  `;
}

let _latestServerInfo = null;

async function checkLatestVersionQuiet() {
  try {
    const res = await fetch(`${API_BASE}/api/version?t=${Date.now()}`);
    if (!res.ok) return null;
    const data = await res.json();
    _latestServerInfo = data;
    const hasNew = Boolean(data.version && data.version !== MYBOD_CLIENT_VERSION);
    const b = document.getElementById('mob-upd-badge');
    if (b) b.style.display = hasNew ? 'inline-block' : 'none';
    const sub = document.getElementById('mob-ver-sub');
    if (sub && hasNew) sub.textContent = `Update v${data.version} ready — tap to update in-app`;
    return data;
  } catch { return null; }
}

async function checkAndUpdateApp() {
  if (!navigator.onLine) {
    showToast('Offline — connect briefly to update in-app');
    return;
  }
  const sub = document.getElementById('mob-ver-sub');
  if (sub) sub.textContent = 'Downloading latest app bundle in-app...';
  showToast('Updating in-app (no APK download needed)...');
  const info = await checkLatestVersionQuiet();
  try {
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map(k => caches.delete(k)));
    }
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg) await reg.update();
    }
    // Pull fresh shell files directly in-app before reload
    await Promise.allSettled([
      fetch('/mobile/', { cache: 'reload' }),
      fetch('/mobile/index.html', { cache: 'reload' }),
      fetch('/mobile/styles.css', { cache: 'reload' }),
      fetch('/mobile/app.js', { cache: 'reload' })
    ]);
  } catch {}

  localStorage.removeItem('mybod_offline_pack_ver');
  const newVer = (info && info.version) || MYBOD_CLIENT_VERSION;
  localStorage.setItem('mybod_installed_ver', newVer);
  if (sub) sub.textContent = `Updated to v${newVer} — reloading in-app...`;
  showToast(`In-app update v${newVer} ready ✓`);
  setTimeout(() => { window.location.replace(`${window.location.pathname}?upd=${Date.now()}`); }, 650);
}

window.addEventListener('DOMContentLoaded', () => {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }
  checkLatestVersionQuiet();
  const uid = localStorage.getItem('mybod_user_id');
  const tok = localStorage.getItem('mybod_token');
  document.body.classList.toggle('theme-momo', uid === 'momo');
  const boot = document.getElementById('boot-intro');
  if (boot) {
    setTimeout(() => boot.classList.add('white-phase'), 720);
    setTimeout(() => boot.classList.add('done'), 1850);
  }
  if (!uid || !tok) {
    localStorage.removeItem('mybod_user_id');
    goScreen('login-screen');
    precacheUserAssetsOffline(state.routines);
  } else {
    state = loadState(uid);
    startMobNotifPoller();
    initMobStepCounter();
    const isMomo = uid === 'momo' || state.profile.gender === 'female';
    document.body.classList.toggle('theme-momo', isMomo);
    applyMobPermissions(state.permissions);
    showWelcomeReadyThenDashboard(isMomo, state.profile.name || (isMomo ? 'Momo' : 'Lian'), 1550);
    setTimeout(() => { downloadAllOfflineContent(false); }, 1200);
    fetch(`${API_BASE}/api/users/${encodeURIComponent(uid)}`, { headers: mobAuthHeaders() })
      .then(r => {
        if (r.status === 401) { logoutMobileUser(); return null; }
        return r.ok ? r.json() : null;
      })
      .then(async data => {
        if (!data || !data.user) return;
        const u = data.user;
        const lastWipe = localStorage.getItem(`mybod_wiped_at_${u.id}`) || '';
        if (u.wipedAt && u.wipedAt > lastWipe) {
          localStorage.setItem(`mybod_wiped_at_${u.id}`, u.wipedAt);
          localStorage.removeItem(`mybod_pending_sync_${u.id}`);
          state.dailyLogs = u.dailyLogs || {};
          state.attendanceLogs = u.attendanceLogs || {};
          state.workoutLogs = u.workoutLogs || [];
          state.measurementHistory = u.measurementHistory || [];
        } else {
          await flushMobOfflineSync(false);
        }
        state.profile = { ...state.profile, ...(u.profile || {}), avatarUrl: (u.profile && u.profile.avatarUrl) || '' };
        state.measurements = { ...state.measurements, ...u.measurements };
        if (u.attendanceLogs && typeof u.attendanceLogs === 'object') {
          state.attendanceLogs = { ...(u.attendanceLogs || {}), ...(state.attendanceLogs || {}) };
        }
        state.permissions = u.permissions || {};
        if (Array.isArray(u.routines) && u.routines.length) state.routines = u.routines;
        if (Array.isArray(u.schedule) && u.schedule.length) state.schedule = u.schedule;
        _origSaveState();
        applyMobPermissions(state.permissions);
        renderActiveTab();
        downloadAllOfflineContent(false);
      }).catch(() => {});
  }
});
