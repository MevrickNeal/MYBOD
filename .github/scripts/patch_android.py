import glob

manifest_path = "android/app/src/main/AndroidManifest.xml"
with open(manifest_path, "r", encoding="utf-8") as f:
    s = f.read()

perms = (
    '<uses-permission android:name="android.permission.INTERNET"/>\n'
    '    <uses-permission android:name="android.permission.POST_NOTIFICATIONS"/>\n'
    '    <uses-permission android:name="android.permission.VIBRATE"/>\n'
    '    <uses-permission android:name="android.permission.ACTIVITY_RECOGNITION"/>\n'
    '    <application'
)
s = s.replace("<application", perms, 1)
s = s.replace(
    'android:label="mybod_athlete"',
    'android:label="MYBOD" android:usesCleartextTraffic="true"',
    1,
)
with open(manifest_path, "w", encoding="utf-8") as f:
    f.write(s)

matches = glob.glob("android/app/src/main/kotlin/**/MainActivity.kt", recursive=True)
if matches:
    kt_path = matches[0]
    pkg = "com.mybod.athlete.mybod_athlete"
    with open(kt_path, "r", encoding="utf-8") as f:
        for line in f:
            if line.startswith("package "):
                pkg = line.strip().split()[1]
                break

    kt_code = f"""package {pkg}

import android.Manifest
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import android.media.AudioAttributes
import android.media.RingtoneManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import androidx.core.app.ActivityCompat
import androidx.core.app.NotificationCompat
import androidx.core.content.ContextCompat
import io.flutter.embedding.android.FlutterActivity
import io.flutter.embedding.engine.FlutterEngine
import io.flutter.plugin.common.MethodChannel
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

class MainActivity : FlutterActivity(), SensorEventListener {{
    private val CHANNEL = "com.mybod.athlete/notify"
    private val STEPS_CHANNEL = "com.mybod.athlete/steps"
    private var pendingPermResult: MethodChannel.Result? = null
    private var pendingStepPermResult: MethodChannel.Result? = null
    private var sensorManager: SensorManager? = null
    private var stepSensor: Sensor? = null

    override fun onCreate(savedInstanceState: Bundle?) {{
        super.onCreate(savedInstanceState)
        sensorManager = getSystemService(Context.SENSOR_SERVICE) as? SensorManager
        stepSensor = sensorManager?.getDefaultSensor(Sensor.TYPE_STEP_COUNTER)
        registerStepListener()
    }}

    private fun registerStepListener() {{
        stepSensor?.let {{ s ->
            sensorManager?.registerListener(this, s, SensorManager.SENSOR_DELAY_NORMAL)
        }}
    }}

    override fun onResume() {{
        super.onResume()
        registerStepListener()
    }}

    private fun todayKey(): String = SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date())

    override fun onSensorChanged(event: SensorEvent?) {{
        if (event?.sensor?.type == Sensor.TYPE_STEP_COUNTER && event.values.isNotEmpty()) {{
            val totalSinceBoot = event.values[0].toLong()
            val prefs = getSharedPreferences("mybod_steps", Context.MODE_PRIVATE)
            val baseKey = "base_" + todayKey()
            var base = prefs.getLong(baseKey, -1L)
            if (base < 0L || totalSinceBoot < base) {{
                base = totalSinceBoot
                prefs.edit().putLong(baseKey, base).apply()
            }}
            val todaySteps = (totalSinceBoot - base).coerceAtLeast(0L)
            prefs.edit().putLong("today_steps_" + todayKey(), todaySteps).apply()
        }}
    }}

    override fun onAccuracyChanged(sensor: Sensor?, accuracy: Int) {{}}

    private fun readSavedTodaySteps(): Long {{
        val prefs = getSharedPreferences("mybod_steps", Context.MODE_PRIVATE)
        return prefs.getLong("today_steps_" + todayKey(), 0L)
    }}

    override fun configureFlutterEngine(flutterEngine: FlutterEngine) {{
        super.configureFlutterEngine(flutterEngine)
        MethodChannel(flutterEngine.dartExecutor.binaryMessenger, CHANNEL).setMethodCallHandler {{ call, result ->
            when (call.method) {{
                "requestPermission" -> {{
                    if (Build.VERSION.SDK_INT >= 33 &&
                        ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {{
                        pendingPermResult = result
                        ActivityCompat.requestPermissions(this, arrayOf(Manifest.permission.POST_NOTIFICATIONS), 1001)
                    }} else {{
                        result.success(true)
                    }}
                }}
                "checkPermission" -> {{
                    val granted = Build.VERSION.SDK_INT < 33 ||
                        ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED
                    result.success(granted)
                }}
                "showNotification" -> {{
                    val title = call.argument<String>("title") ?: "MYBOD"
                    val body = call.argument<String>("body") ?: ""
                    showNativeNotification(title, body)
                    result.success(true)
                }}
                "openUrl" -> {{
                    val url = call.argument<String>("url") ?: ""
                    if (url.isNotEmpty()) {{
                        val intent = Intent(Intent.ACTION_VIEW, Uri.parse(url))
                        startActivity(intent)
                    }}
                    result.success(true)
                }}
                else -> result.notImplemented()
            }}
        }}

        MethodChannel(flutterEngine.dartExecutor.binaryMessenger, STEPS_CHANNEL).setMethodCallHandler {{ call, result ->
            when (call.method) {{
                "requestStepPermission" -> {{
                    if (Build.VERSION.SDK_INT >= 29 &&
                        ContextCompat.checkSelfPermission(this, Manifest.permission.ACTIVITY_RECOGNITION) != PackageManager.PERMISSION_GRANTED) {{
                        pendingStepPermResult = result
                        ActivityCompat.requestPermissions(this, arrayOf(Manifest.permission.ACTIVITY_RECOGNITION), 1002)
                    }} else {{
                        registerStepListener()
                        result.success(true)
                    }}
                }}
                "getTodaySteps" -> {{
                    result.success(mapOf("steps" to readSavedTodaySteps(), "available" to (stepSensor != null)))
                }}
                else -> result.notImplemented()
            }}
        }}
    }}

    override fun onRequestPermissionsResult(requestCode: Int, permissions: Array<out String>, grantResults: IntArray) {{
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        if (requestCode == 1001) {{
            val granted = grantResults.isNotEmpty() && grantResults[0] == PackageManager.PERMISSION_GRANTED
            pendingPermResult?.success(granted)
            pendingPermResult = null
        }} else if (requestCode == 1002) {{
            val granted = grantResults.isNotEmpty() && grantResults[0] == PackageManager.PERMISSION_GRANTED
            if (granted) registerStepListener()
            pendingStepPermResult?.success(granted)
            pendingStepPermResult = null
        }}
    }}

    private fun showNativeNotification(title: String, body: String) {{
        val nm = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        val chanId = "mybod_alerts_v2"
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {{
            val soundUri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION)
            val attrs = AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_NOTIFICATION_COMMUNICATION_INSTANT)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                .build()
            val ch = NotificationChannel(chanId, "MYBOD Messages & Alerts", NotificationManager.IMPORTANCE_HIGH)
            ch.enableVibration(true)
            ch.vibrationPattern = longArrayOf(0, 180, 70, 180)
            ch.setSound(soundUri, attrs)
            nm.createNotificationChannel(ch)
        }}
        val intent = Intent(this, MainActivity::class.java).apply {{
            flags = Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP
        }}
        val flags = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT else PendingIntent.FLAG_UPDATE_CURRENT
        val pi = PendingIntent.getActivity(this, 0, intent, flags)
        val n = NotificationCompat.Builder(this, chanId)
            .setSmallIcon(applicationInfo.icon)
            .setContentTitle(title)
            .setContentText(body)
            .setStyle(NotificationCompat.BigTextStyle().bigText(body))
            .setCategory(NotificationCompat.CATEGORY_MESSAGE)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setDefaults(NotificationCompat.DEFAULT_ALL)
            .setAutoCancel(true)
            .setContentIntent(pi)
            .build()
        nm.notify((System.currentTimeMillis() % 100000).toInt(), n)
    }}
}}
"""
    with open(kt_path, "w", encoding="utf-8") as f:
        f.write(kt_code)
