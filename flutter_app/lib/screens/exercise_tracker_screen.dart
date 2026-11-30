import 'dart:async';
import 'package:flutter/material.dart';
import 'package:video_player/video_player.dart';
import '../services/api_service.dart';

class ExerciseTrackerScreen extends StatefulWidget {
  final int routineIndex;
  const ExerciseTrackerScreen({super.key, required this.routineIndex});

  @override
  State<ExerciseTrackerScreen> createState() => _ExerciseTrackerScreenState();
}

class _ExerciseTrackerScreenState extends State<ExerciseTrackerScreen> {
  VideoPlayerController? _videoCtrl;
  bool _muted = true;
  int _restSeconds = 0;
  Timer? _restTimer;
  final List<Map<String, dynamic>> _sets = [];
  int _activeSetIdx = 0;
  final _noteCtrl = TextEditingController();

  Map<String, dynamic> get ex => (MyBodState.userData!['routines'] as List)[widget.routineIndex] as Map<String, dynamic>;

  @override
  void initState() {
    super.initState();
    final targetSets = (ex['targetSets'] as num?)?.toInt() ?? 4;
    final targetReps = (ex['targetReps'] as num?)?.toInt() ?? 10;
    final w = (ex['weight'] as num?)?.toDouble() ?? 10.0;
    for (int i = 0; i < targetSets; i++) {
      _sets.add({'weight': w, 'reps': targetReps, 'rpe': 8, 'quality': 'Good', 'done': false});
    }
    _initVideo();
  }

  void _initVideo() {
    _videoCtrl?.dispose();
    _videoCtrl = null;
    final url = (ex['videoUrl'] ?? '').toString().trim();
    if (url.isNotEmpty) {
      _videoCtrl = VideoPlayerController.networkUrl(Uri.parse(url))
        ..initialize().then((_) {
          if (mounted) {
            _videoCtrl?.setLooping(true);
            _videoCtrl?.setVolume(_muted ? 0 : 1);
            _videoCtrl?.play();
            setState(() {});
          }
        });
    }
  }

  @override
  void dispose() {
    _videoCtrl?.dispose();
    _restTimer?.cancel();
    _noteCtrl.dispose();
    super.dispose();
  }

  void _startRest(int sec) {
    _restTimer?.cancel();
    setState(() => _restSeconds = sec);
    _restTimer = Timer.periodic(const Duration(seconds: 1), (t) {
      if (_restSeconds <= 1) {
        t.cancel();
        if (mounted) setState(() => _restSeconds = 0);
      } else {
        if (mounted) setState(() => _restSeconds--);
      }
    });
  }

  void _cycleMode() {
    final modes = List<String>.from(ex['modes'] ?? ['Machine']);
    final idx = modes.indexOf(ex['mode']);
    final nextMode = modes[(idx + 1) % modes.length];
    ex['mode'] = nextMode;
    final mw = ex['modeWeights'] as Map<String, dynamic>?;
    if (mw != null && mw[nextMode] != null) {
      ex['weight'] = mw[nextMode];
      for (final s in _sets) {
        if (s['done'] != true) s['weight'] = mw[nextMode];
      }
    }
    MyBodState.syncWithServer();
    setState(() {});
  }

  Future<void> _editVideoUrl() async {
    final ctrl = TextEditingController(text: (ex['videoUrl'] ?? '').toString());
    final res = await showDialog<String>(
      context: context,
      builder: (_) => AlertDialog(
        title: Text('Direct MP4 URL • ${ex['title']}'),
        content: TextField(controller: ctrl, decoration: const InputDecoration(hintText: 'https://...mp4')),
        actions: [
          TextButton(onPressed: () => Navigator.pop(context), child: const Text('Cancel')),
          ElevatedButton(onPressed: () => Navigator.pop(context, ctrl.text.trim()), child: const Text('Save')),
        ],
      ),
    );
    if (res != null) {
      ex['videoUrl'] = res;
      await MyBodState.syncWithServer();
      _initVideo();
      setState(() {});
    }
  }

  Future<void> _logActiveSet() async {
    final s = _sets[_activeSetIdx];
    s['done'] = true;
    final logs = List<dynamic>.from(MyBodState.userData!['workoutLogs'] ?? []);
    final w = (s['weight'] as num).toDouble();
    final r = (s['reps'] as num).toInt();
    logs.add({
      'id': DateTime.now().millisecondsSinceEpoch,
      'date': MyBodState.todayISO(),
      'exerciseId': ex['id'],
      'title': ex['title'],
      'mode': ex['mode'],
      'weight': w,
      'reps': r,
      'rpe': s['rpe'],
      'volume': w * r,
      'note': _noteCtrl.text.trim(),
    });
    MyBodState.userData!['workoutLogs'] = logs;
    if (_activeSetIdx + 1 < _sets.length) _activeSetIdx++;
    _startRest(90);
    await MyBodState.syncWithServer();
    if (mounted) {
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Set logged: $r reps @ $w kg')));
      setState(() {});
    }
  }

  @override
  Widget build(BuildContext context) {
    final photo = (ex['defaultPhoto'] ?? '').toString();
    final activeSet = _sets[_activeSetIdx];
    return Scaffold(
      backgroundColor: const Color(0xFFF6F7F5),
      appBar: AppBar(
        backgroundColor: Colors.white,
        title: Text(ex['title'] ?? 'Exercise', style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w700)),
        actions: [
          TextButton(
            onPressed: _cycleMode,
            child: Chip(label: Text('${ex['mode']}', style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w600)), backgroundColor: const Color(0xFFDFF553)),
          ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          if (photo.startsWith('assets/'))
            Container(
              height: 220,
              decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(20)),
              clipBehavior: Clip.antiAlias,
              child: Image.asset(photo, fit: BoxFit.contain),
            ),
          const SizedBox(height: 12),
          Container(
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(18)),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Text('Form Video', style: TextStyle(fontWeight: FontWeight.w700)),
                    TextButton.icon(onPressed: _editVideoUrl, icon: const Icon(Icons.link, size: 16), label: const Text('Video URL')),
                  ],
                ),
                if (_videoCtrl != null && _videoCtrl!.value.isInitialized)
                  ClipRRect(
                    borderRadius: BorderRadius.circular(12),
                    child: AspectRatio(
                      aspectRatio: _videoCtrl!.value.aspectRatio,
                      child: Stack(
                        alignment: Alignment.bottomRight,
                        children: [
                          VideoPlayer(_videoCtrl!),
                          Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              IconButton(
                                color: Colors.white,
                                icon: Icon(_videoCtrl!.value.isPlaying ? Icons.pause_circle : Icons.play_circle),
                                onPressed: () => setState(() => _videoCtrl!.value.isPlaying ? _videoCtrl!.pause() : _videoCtrl!.play()),
                              ),
                              IconButton(
                                color: Colors.white,
                                icon: Icon(_muted ? Icons.volume_off : Icons.volume_up),
                                onPressed: () => setState(() {
                                  _muted = !_muted;
                                  _videoCtrl!.setVolume(_muted ? 0 : 1);
                                }),
                              ),
                            ],
                          ),
                        ],
                      ),
                    ),
                  )
                else
                  Container(
                    height: 90,
                    alignment: Alignment.center,
                    decoration: BoxDecoration(color: const Color(0xFF141517), borderRadius: BorderRadius.circular(12)),
                    child: TextButton(
                      onPressed: _editVideoUrl,
                      child: const Text('Tap to paste direct MP4 Video URL', style: TextStyle(color: Color(0xFFDFF553))),
                    ),
                  ),
              ],
            ),
          ),
          const SizedBox(height: 12),
          Container(
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(18)),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text('Sets (${_sets.where((s) => s['done'] == true).length}/${_sets.length})', style: const TextStyle(fontWeight: FontWeight.w700)),
                    if (_restSeconds > 0)
                      Chip(label: Text('Rest ${_restSeconds}s'), backgroundColor: const Color(0xFFDFF553))
                    else
                      TextButton(
                        onPressed: () => setState(() => _sets.add({'weight': activeSet['weight'], 'reps': activeSet['reps'], 'rpe': 8, 'quality': 'Good', 'done': false})),
                        child: const Text('+ Add Set'),
                      ),
                  ],
                ),
                Wrap(
                  spacing: 8,
                  children: List.generate(_sets.length, (i) {
                    final s = _sets[i];
                    return ChoiceChip(
                      label: Text('S${i + 1} ${s['done'] == true ? '✓' : ''}'),
                      selected: i == _activeSetIdx,
                      selectedColor: const Color(0xFFDFF553),
                      onSelected: (_) => setState(() => _activeSetIdx = i),
                    );
                  }),
                ),
                const SizedBox(height: 12),
                Row(
                  children: [
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text('Weight (kg)', style: TextStyle(fontSize: 12, color: Color(0xFF6E6E6A))),
                          Row(
                            children: [
                              IconButton(onPressed: () => setState(() => activeSet['weight'] = ((activeSet['weight'] as num) - 2.5).clamp(0, 500)), icon: const Icon(Icons.remove_circle_outline)),
                              Text('${activeSet['weight']} kg', style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 16)),
                              IconButton(onPressed: () => setState(() => activeSet['weight'] = (activeSet['weight'] as num) + 2.5), icon: const Icon(Icons.add_circle_outline)),
                            ],
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
                const Text('Target Reps', style: TextStyle(fontSize: 12, color: Color(0xFF6E6E6A))),
                const SizedBox(height: 6),
                Wrap(
                  spacing: 6,
                  children: [5, 8, 10, 12, 15].map((r) {
                    return ChoiceChip(
                      label: Text('$r'),
                      selected: activeSet['reps'] == r,
                      selectedColor: const Color(0xFFDFF553),
                      onSelected: (_) => setState(() => activeSet['reps'] = r),
                    );
                  }).toList(),
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: _noteCtrl,
                  decoration: InputDecoration(
                    labelText: 'Session Note',
                    border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
                  ),
                ),
                const SizedBox(height: 14),
                SizedBox(
                  width: double.infinity,
                  child: ElevatedButton(
                    style: ElevatedButton.styleFrom(
                      backgroundColor: const Color(0xFF171717),
                      foregroundColor: const Color(0xFFDFF553),
                      padding: const EdgeInsets.symmetric(vertical: 14),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(999)),
                    ),
                    onPressed: _logActiveSet,
                    child: Text('Complete Set ${_activeSetIdx + 1} ✓', style: const TextStyle(fontWeight: FontWeight.w700)),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
