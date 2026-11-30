import 'package:flutter/material.dart';
import '../services/api_service.dart';
import 'main_shell.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  final _serverCtrl = TextEditingController(text: MyBodState.serverUrl);
  final _identityCtrl = TextEditingController();
  final _pinCtrl = TextEditingController(text: '1234');
  List<Map<String, dynamic>> _discoveredUsers = [];
  bool _loading = false;
  String? _error;

  @override
  void initState() {
    super.initState();
    _loadUsers();
  }

  Future<void> _loadUsers() async {
    try {
      final list = await MyBodState.fetchAvailableUsers(_serverCtrl.text);
      if (mounted) setState(() => _discoveredUsers = list);
    } catch (_) {}
  }

  Future<void> _handleLogin() async {
    if (_identityCtrl.text.trim().isEmpty) {
      setState(() => _error = 'Select or enter your user identity (e.g. Lian or Momo)');
      return;
    }
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      await MyBodState.login(_serverCtrl.text, _identityCtrl.text, _pinCtrl.text);
      if (!mounted) return;
      Navigator.of(context).pushReplacement(MaterialPageRoute(builder: (_) => const MainShell()));
    } catch (e) {
      setState(() => _error = e.toString().replaceFirst('Exception: ', ''));
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF141517),
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(24),
            child: Container(
              padding: const EdgeInsets.all(24),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(28),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Row(
                    children: [
                      Container(
                        width: 42,
                        height: 42,
                        decoration: const BoxDecoration(color: Color(0xFF171717), shape: BoxShape.circle),
                        alignment: Alignment.center,
                        child: const Text('M', style: TextStyle(color: Color(0xFFDFF553), fontWeight: FontWeight.bold, fontSize: 18)),
                      ),
                      const SizedBox(width: 12),
                      const Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text('MYBOD', style: TextStyle(fontSize: 20, fontWeight: FontWeight.w800)),
                          Text('Your Body, Your Standard', style: TextStyle(fontSize: 12, color: Color(0xFF6E6E6A))),
                        ],
                      )
                    ],
                  ),
                  const SizedBox(height: 20),
                  const Text('Who is training today?', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700)),
                  const SizedBox(height: 6),
                  const Text('Log in with your identity created on the Web Admin Dashboard.', style: TextStyle(fontSize: 12, color: Color(0xFF6E6E6A))),
                  const SizedBox(height: 14),
                  if (_discoveredUsers.isNotEmpty) ...[
                    Wrap(
                      spacing: 8,
                      runSpacing: 8,
                      children: _discoveredUsers.map((u) {
                        final selected = _identityCtrl.text.toLowerCase() == (u['id'] as String).toLowerCase();
                        return ChoiceChip(
                          label: Text('${u['name']} (${u['gender']})'),
                          selected: selected,
                          selectedColor: const Color(0xFFDFF553),
                          onSelected: (_) => setState(() => _identityCtrl.text = u['id'] as String),
                        );
                      }).toList(),
                    ),
                    const SizedBox(height: 14),
                  ],
                  TextField(
                    controller: _identityCtrl,
                    decoration: InputDecoration(
                      labelText: 'User Identity (e.g. lian, momo)',
                      border: OutlineInputBorder(borderRadius: BorderRadius.circular(14)),
                    ),
                  ),
                  const SizedBox(height: 12),
                  TextField(
                    controller: _pinCtrl,
                    obscureText: true,
                    keyboardType: TextInputType.number,
                    decoration: InputDecoration(
                      labelText: 'PIN',
                      border: OutlineInputBorder(borderRadius: BorderRadius.circular(14)),
                    ),
                  ),
                  const SizedBox(height: 12),
                  TextField(
                    controller: _serverCtrl,
                    decoration: InputDecoration(
                      labelText: 'Web Admin Server URL',
                      suffixIcon: IconButton(icon: const Icon(Icons.refresh), onPressed: _loadUsers),
                      border: OutlineInputBorder(borderRadius: BorderRadius.circular(14)),
                    ),
                  ),
                  if (_error != null) ...[
                    const SizedBox(height: 10),
                    Text(_error!, style: const TextStyle(color: Colors.red, fontSize: 12)),
                  ],
                  const SizedBox(height: 18),
                  ElevatedButton(
                    style: ElevatedButton.styleFrom(
                      backgroundColor: const Color(0xFF171717),
                      foregroundColor: const Color(0xFFDFF553),
                      padding: const EdgeInsets.symmetric(vertical: 15),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(999)),
                    ),
                    onPressed: _loading ? null : _handleLogin,
                    child: _loading
                        ? const SizedBox(height: 18, width: 18, child: CircularProgressIndicator(strokeWidth: 2, color: Color(0xFFDFF553)))
                        : const Text('Enter Studio →', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 15)),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
