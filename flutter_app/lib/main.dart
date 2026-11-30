import 'package:flutter/material.dart';
import 'services/api_service.dart';
import 'screens/login_screen.dart';
import 'screens/main_shell.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await MyBodState.loadSavedSession();
  runApp(const MyBodApp());
}

class MyBodApp extends StatelessWidget {
  const MyBodApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'MYBOD',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        useMaterial3: true,
        scaffoldBackgroundColor: const Color(0xFFF6F7F5),
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xFF171717),
          primary: const Color(0xFF171717),
          secondary: const Color(0xFFDFF553),
          surface: Colors.white,
        ),
      ),
      home: MyBodState.userData != null ? const MainShell() : const LoginScreen(),
    );
  }
}
