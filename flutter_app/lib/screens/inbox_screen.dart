import 'dart:async';
import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import 'package:video_player/video_player.dart';
import '../services/api_service.dart';

class InboxScreen extends StatefulWidget {
  const InboxScreen({super.key});

  @override
  State<InboxScreen> createState() => _InboxScreenState();
}

class _InboxScreenState extends State<InboxScreen> {
  final _textCtrl = TextEditingController();
  final _picker = ImagePicker();
  List<Map<String, dynamic>> _peers = [];
  String _peerId = '';
  List<Map<String, dynamic>> _messages = [];
  bool _sending = false;
  Timer? _pollTimer;

  @override
  void initState() {
    super.initState();
    _initPeers();
    _pollTimer = Timer.periodic(const Duration(seconds: 5), (_) => _loadMessages());
  }

  @override
  void dispose() {
    _pollTimer?.cancel();
    _textCtrl.dispose();
    super.dispose();
  }

  Future<void> _initPeers() async {
    try {
      final all = await MyBodState.fetchAvailableUsers(MyBodState.serverUrl);
      final others = all.where((u) => u['id'] != MyBodState.activeUserId).toList();
      if (mounted) {
        setState(() {
          _peers = others;
          if (_peers.isNotEmpty && _peerId.isEmpty) {
            _peerId = _peers.first['id'] as String;
          }
        });
        await _loadMessages();
      }
    } catch (_) {}
  }

  Future<void> _loadMessages() async {
    if (_peerId.isEmpty) return;
    try {
      final msgs = await MyBodState.fetchMessages(_peerId);
      if (mounted) setState(() => _messages = msgs);
    } catch (_) {}
  }

  Future<void> _sendText() async {
    final txt = _textCtrl.text.trim();
    if (txt.isEmpty || _peerId.isEmpty || _sending) return;
    setState(() => _sending = true);
    try {
      await MyBodState.sendMessage(receiverId: _peerId, text: txt);
      _textCtrl.clear();
      await _loadMessages();
    } catch (e) {
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('$e')));
    } finally {
      if (mounted) setState(() => _sending = false);
    }
  }

  Future<void> _pickAndSendMedia(bool isVideo) async {
    if (_peerId.isEmpty || _sending) return;
    final XFile? file = isVideo
        ? await _picker.pickVideo(source: ImageSource.gallery)
        : await _picker.pickImage(source: ImageSource.gallery, imageQuality: 80);
    if (file == null) return;

    setState(() => _sending = true);
    try {
      final bytes = await file.readAsBytes();
      final b64 = base64Encode(bytes);
      await MyBodState.sendMessage(
        receiverId: _peerId,
        text: _textCtrl.text.trim(),
        mediaBase64: b64,
        mediaName: file.name,
        mediaType: isVideo ? 'video' : 'image',
      );
      _textCtrl.clear();
      await _loadMessages();
    } catch (e) {
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Upload failed: $e')));
    } finally {
      if (mounted) setState(() => _sending = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 14, 16, 8),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Text('Inbox', style: TextStyle(fontSize: 22, fontWeight: FontWeight.w800)),
              if (_peers.isNotEmpty)
                DropdownButton<String>(
                  value: _peerId,
                  underline: const SizedBox(),
                  items: _peers.map((p) => DropdownMenuItem(value: p['id'] as String, child: Text('Chat: ${p['name']}'))).toList(),
                  onChanged: (v) {
                    if (v != null) {
                      setState(() => _peerId = v);
                      _loadMessages();
                    }
                  },
                ),
            ],
          ),
        ),
        Expanded(
          child: RefreshIndicator(
            onRefresh: _loadMessages,
            child: _messages.isEmpty
                ? ListView(children: const [
                    SizedBox(height: 120),
                    Center(child: Text('No messages yet. Send text, photos, or videos!', style: TextStyle(color: Color(0xFF6E6E6A)))),
                  ])
                : ListView.builder(
                    padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                    itemCount: _messages.length,
                    itemBuilder: (_, i) {
                      final m = _messages[i];
                      final isMe = m['senderId'] == MyBodState.activeUserId;
                      final mediaUrl = (m['mediaUrl'] ?? '').toString();
                      final fullUrl = mediaUrl.isNotEmpty ? '${MyBodState.serverUrl}$mediaUrl' : '';
                      final isVideo = m['mediaType'] == 'video';

                      return Align(
                        alignment: isMe ? Alignment.centerRight : Alignment.centerLeft,
                        child: Container(
                          margin: const EdgeInsets.only(bottom: 10),
                          padding: const EdgeInsets.all(11),
                          constraints: BoxConstraints(maxWidth: MediaQuery.of(context).size.width * 0.76),
                          decoration: BoxDecoration(
                            color: isMe ? const Color(0xFF171717) : Colors.white,
                            borderRadius: BorderRadius.circular(18),
                          ),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              if ((m['text'] ?? '').toString().isNotEmpty)
                                Text(
                                  m['text'].toString(),
                                  style: TextStyle(color: isMe ? Colors.white : const Color(0xFF171717), fontSize: 14),
                                ),
                              if (fullUrl.isNotEmpty && !isVideo) ...[
                                const SizedBox(height: 6),
                                ClipRRect(
                                  borderRadius: BorderRadius.circular(12),
                                  child: Image.network(fullUrl, fit: BoxFit.cover),
                                ),
                              ],
                              if (fullUrl.isNotEmpty && isVideo) ...[
                                const SizedBox(height: 6),
                                _InlineVideoBubble(url: fullUrl),
                              ],
                              const SizedBox(height: 4),
                              Text(
                                (m['createdAt'] ?? '').toString().length >= 16 ? m['createdAt'].toString().substring(11, 16) : '',
                                style: TextStyle(fontSize: 10, color: isMe ? Colors.white60 : const Color(0xFF6E6E6A)),
                              ),
                            ],
                          ),
                        ),
                      );
                    },
                  ),
          ),
        ),
        Container(
          padding: const EdgeInsets.fromLTRB(10, 8, 10, 10),
          color: Colors.white,
          child: Row(
            children: [
              IconButton(
                icon: const Icon(Icons.image_outlined),
                onPressed: _sending ? null : () => _pickAndSendMedia(false),
                tooltip: 'Send Image',
              ),
              IconButton(
                icon: const Icon(Icons.videocam_outlined),
                onPressed: _sending ? null : () => _pickAndSendMedia(true),
                tooltip: 'Send Video',
              ),
              Expanded(
                child: TextField(
                  controller: _textCtrl,
                  decoration: InputDecoration(
                    hintText: 'Message...',
                    contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                    border: OutlineInputBorder(borderRadius: BorderRadius.circular(999)),
                  ),
                ),
              ),
              const SizedBox(width: 6),
              CircleAvatar(
                backgroundColor: const Color(0xFF171717),
                child: IconButton(
                  icon: _sending
                      ? const SizedBox(width: 16, height: 16, child: CircularProgressIndicator(strokeWidth: 2, color: Color(0xFFDFF553)))
                      : const Icon(Icons.send, color: Color(0xFFDFF553), size: 18),
                  onPressed: _sending ? null : _sendText,
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }
}

class _InlineVideoBubble extends StatefulWidget {
  final String url;
  const _InlineVideoBubble({required this.url});

  @override
  State<_InlineVideoBubble> createState() => _InlineVideoBubbleState();
}

class _InlineVideoBubbleState extends State<_InlineVideoBubble> {
  late VideoPlayerController _ctrl;
  bool _ready = false;

  @override
  void initState() {
    super.initState();
    _ctrl = VideoPlayerController.networkUrl(Uri.parse(widget.url))
      ..initialize().then((_) {
        if (mounted) setState(() => _ready = true);
      });
  }

  @override
  void dispose() {
    _ctrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    if (!_ready) {
      return Container(
        height: 120,
        alignment: Alignment.center,
        decoration: BoxDecoration(color: Colors.black26, borderRadius: BorderRadius.circular(12)),
        child: const CircularProgressIndicator(strokeWidth: 2),
      );
    }
    return ClipRRect(
      borderRadius: BorderRadius.circular(12),
      child: AspectRatio(
        aspectRatio: _ctrl.value.aspectRatio,
        child: Stack(
          alignment: Alignment.center,
          children: [
            VideoPlayer(_ctrl),
            IconButton(
              iconSize: 40,
              color: const Color(0xFFDFF553),
              icon: Icon(_ctrl.value.isPlaying ? Icons.pause_circle : Icons.play_circle),
              onPressed: () => setState(() => _ctrl.value.isPlaying ? _ctrl.pause() : _ctrl.play()),
            ),
          ],
        ),
      ),
    );
  }
}
