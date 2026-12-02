import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:webview_flutter/webview_flutter.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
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
        scaffoldBackgroundColor: const Color(0xFF141517),
      ),
      home: const MyBodMobileShell(),
    );
  }
}

class MyBodMobileShell extends StatefulWidget {
  const MyBodMobileShell({super.key});

  @override
  State<MyBodMobileShell> createState() => _MyBodMobileShellState();
}

class _MyBodMobileShellState extends State<MyBodMobileShell> {
  static const _notifyChannel = MethodChannel('com.mybod.athlete/notify');
  late final WebViewController _controller;
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _notifyChannel.invokeMethod('requestPermission').catchError((_) {});
    _controller = WebViewController()
      ..setJavaScriptMode(JavaScriptMode.unrestricted)
      ..setBackgroundColor(const Color(0xFFF6F7F5))
      ..addJavaScriptChannel(
        'MYBODNativeNotify',
        onMessageReceived: (JavaScriptMessage message) async {
          try {
            final data = jsonDecode(message.message) as Map<String, dynamic>;
            if (data['action'] == 'requestPermission') {
              final granted = await _notifyChannel.invokeMethod<bool>('requestPermission') ?? false;
              _controller.runJavaScript(
                'window._onAndroidNotifPermissionResult && window._onAndroidNotifPermissionResult(${granted ? 'true' : 'false'});',
              ).catchError((_) {});
              return;
            }
            if (data['action'] == 'checkPermission') {
              final granted = await _notifyChannel.invokeMethod<bool>('checkPermission') ?? false;
              _controller.runJavaScript(
                'window._onAndroidNotifPermissionResult && window._onAndroidNotifPermissionResult(${granted ? 'true' : 'false'});',
              ).catchError((_) {});
              return;
            }
            await _notifyChannel.invokeMethod('showNotification', {
              'title': (data['title'] ?? 'MYBOD').toString(),
              'body': (data['body'] ?? '').toString(),
            });
          } catch (_) {}
        },
      )
      ..addJavaScriptChannel(
        'MYBODNativeOpenUrl',
        onMessageReceived: (JavaScriptMessage message) {
          final url = message.message.trim();
          if (url.startsWith('http')) {
            _notifyChannel.invokeMethod('openUrl', {'url': url}).catchError((_) {});
          }
        },
      )
      ..setNavigationDelegate(
        NavigationDelegate(
          onNavigationRequest: (NavigationRequest req) {
            if (req.url.endsWith('.apk') || req.url.contains('/releases/download/')) {
              _notifyChannel.invokeMethod('openUrl', {'url': req.url}).catchError((_) {});
              return NavigationDecision.prevent;
            }
            return NavigationDecision.navigate;
          },
          onPageFinished: (_) {
            if (mounted) setState(() => _loading = false);
          },
        ),
      )
      ..loadRequest(Uri.parse('https://mybod.vercel.app/mobile/'));
  }

  @override
  Widget build(BuildContext context) {
    return PopScope(
      canPop: false,
      onPopInvokedWithResult: (didPop, _) async {
        if (didPop) return;
        if (await _controller.canGoBack()) {
          await _controller.goBack();
        }
      },
      child: Scaffold(
        backgroundColor: const Color(0xFFF6F7F5),
        body: SafeArea(
          child: Stack(
            children: [
              WebViewWidget(controller: _controller),
              if (_loading)
                const Center(
                  child: CircularProgressIndicator(color: Color(0xFF171717)),
                ),
            ],
          ),
        ),
      ),
    );
  }
}
