import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

class MyBodState {
  static String serverUrl = 'https://mybod.vercel.app';
  static String? activeUserId;
  static Map<String, dynamic>? userData;
  static Map<String, dynamic> appConfig = {};

  static String todayISO() => DateTime.now().toIso8601String().substring(0, 10);

  static Future<void> loadSavedSession() async {
    final prefs = await SharedPreferences.getInstance();
    serverUrl = prefs.getString('mybod_server_url') ?? 'https://mybod.vercel.app';
    activeUserId = prefs.getString('mybod_active_user_id');
    final raw = prefs.getString('mybod_user_data');
    if (raw != null && raw.isNotEmpty) {
      userData = jsonDecode(raw) as Map<String, dynamic>;
    }
    final cfgRaw = prefs.getString('mybod_app_config');
    if (cfgRaw != null && cfgRaw.isNotEmpty) {
      appConfig = jsonDecode(cfgRaw) as Map<String, dynamic>;
    }
  }

  static Future<void> saveLocal() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('mybod_server_url', serverUrl);
    if (activeUserId != null) {
      await prefs.setString('mybod_active_user_id', activeUserId!);
    }
    if (userData != null) {
      await prefs.setString('mybod_user_data', jsonEncode(userData));
    }
    await prefs.setString('mybod_app_config', jsonEncode(appConfig));
  }

  static Future<List<Map<String, dynamic>>> fetchAvailableUsers(String baseUrl) async {
    final clean = baseUrl.trim().replaceAll(RegExp(r'/$'), '');
    final res = await http.get(Uri.parse('$clean/api/users')).timeout(const Duration(seconds: 6));
    if (res.statusCode != 200) throw Exception('Server error ${res.statusCode}');
    final body = jsonDecode(res.body) as Map<String, dynamic>;
    return List<Map<String, dynamic>>.from(body['users'] ?? []);
  }

  static Future<void> login(String baseUrl, String identity, String pin) async {
    final clean = baseUrl.trim().replaceAll(RegExp(r'/$'), '');
    final res = await http
        .post(
          Uri.parse('$clean/api/auth/login'),
          headers: {'Content-Type': 'application/json'},
          body: jsonEncode({'identity': identity.trim(), 'pin': pin.trim()}),
        )
        .timeout(const Duration(seconds: 8));
    final body = jsonDecode(res.body) as Map<String, dynamic>;
    if (res.statusCode != 200) {
      throw Exception(body['error'] ?? 'Login failed');
    }
    serverUrl = clean;
    userData = body['user'] as Map<String, dynamic>;
    appConfig = (body['appConfig'] as Map<String, dynamic>?) ?? {};
    activeUserId = userData!['id'] as String;
    await saveLocal();
  }

  static Future<void> syncWithServer() async {
    if (activeUserId == null || userData == null) return;
    await saveLocal();
    try {
      final res = await http
          .post(
            Uri.parse('$serverUrl/api/users/$activeUserId/sync'),
            headers: {'Content-Type': 'application/json'},
            body: jsonEncode({
              'profile': userData!['profile'],
              'measurements': userData!['measurements'],
              'dailyLogs': userData!['dailyLogs'],
              'workoutLogs': userData!['workoutLogs'],
              'measurementHistory': userData!['measurementHistory'],
              'routines': userData!['routines'],
            }),
          )
          .timeout(const Duration(seconds: 6));
      if (res.statusCode == 200) {
        final body = jsonDecode(res.body) as Map<String, dynamic>;
        if (body['user'] != null) {
          userData = body['user'] as Map<String, dynamic>;
          await saveLocal();
        }
      }
    } catch (_) {
      // Offline-first: local data stays saved and syncs next time online
    }
  }

  static Future<void> refreshFromServer() async {
    if (activeUserId == null) return;
    final res = await http
        .get(Uri.parse('$serverUrl/api/users/$activeUserId'))
        .timeout(const Duration(seconds: 6));
    if (res.statusCode == 200) {
      final body = jsonDecode(res.body) as Map<String, dynamic>;
      userData = body['user'] as Map<String, dynamic>;
      appConfig = (body['appConfig'] as Map<String, dynamic>?) ?? appConfig;
      await saveLocal();
    }
  }

  static Future<void> logout() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove('mybod_active_user_id');
    await prefs.remove('mybod_user_data');
    activeUserId = null;
    userData = null;
  }

  static Future<List<Map<String, dynamic>>> fetchMessages(String peerId) async {
    if (activeUserId == null) return [];
    final res = await http
        .get(Uri.parse('$serverUrl/api/messages?userId=$activeUserId&peerId=$peerId'))
        .timeout(const Duration(seconds: 6));
    if (res.statusCode != 200) return [];
    final body = jsonDecode(res.body) as Map<String, dynamic>;
    return List<Map<String, dynamic>>.from(body['messages'] ?? []);
  }

  static Future<void> sendMessage({
    required String receiverId,
    String text = '',
    String mediaBase64 = '',
    String mediaName = '',
    String mediaType = '',
  }) async {
    if (activeUserId == null) return;
    final res = await http
        .post(
          Uri.parse('$serverUrl/api/messages'),
          headers: {'Content-Type': 'application/json'},
          body: jsonEncode({
            'senderId': activeUserId,
            'receiverId': receiverId,
            'text': text,
            'mediaBase64': mediaBase64,
            'mediaName': mediaName,
            'mediaType': mediaType,
          }),
        )
        .timeout(const Duration(seconds: 25));
    if (res.statusCode != 201) {
      throw Exception('Failed to send message');
    }
  }

  static Map<String, dynamic> getTodayLog() {
    final logs = (userData?['dailyLogs'] as Map<String, dynamic>?) ?? {};
    final today = todayISO();
    if (logs[today] == null) {
      logs[today] = {'waterMl': 0, 'calories': 0, 'proteinG': 0, 'sleepHrs': 0.0, 'steps': 0};
      userData?['dailyLogs'] = logs;
    }
    return logs[today] as Map<String, dynamic>;
  }
}
