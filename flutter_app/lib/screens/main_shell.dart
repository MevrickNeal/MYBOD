import 'package:flutter/material.dart';
import '../services/api_service.dart';
import 'exercise_tracker_screen.dart';
import 'inbox_screen.dart';
import 'login_screen.dart';

class MainShell extends StatefulWidget {
  const MainShell({super.key});

  @override
  State<MainShell> createState() => _MainShellState();
}

class _MainShellState extends State<MainShell> {
  int _tabIdx = 0;
  bool _datePlanView = true;
  int _selectedDayIdx = DateTime.now().weekday - 1;
  String _filter = 'all';

  Map<String, dynamic> get u => MyBodState.userData!;
  Map<String, dynamic> get profile => (u['profile'] as Map<String, dynamic>);
  Map<String, dynamic> get meas => (u['measurements'] as Map<String, dynamic>);
  List<dynamic> get routines => (u['routines'] as List<dynamic>);
  List<dynamic> get schedule => (u['schedule'] as List<dynamic>);

  Future<void> _logout() async {
    await MyBodState.syncWithServer();
    await MyBodState.logout();
    if (!mounted) return;
    Navigator.of(context).pushReplacement(MaterialPageRoute(builder: (_) => const LoginScreen()));
  }

  Future<void> _refreshFromWeb() async {
    try {
      await MyBodState.refreshFromServer();
      if (mounted) {
        setState(() {});
        ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Synced latest config from Web Admin')));
      }
    } catch (_) {
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Offline — using local data')));
    }
  }

  @override
  Widget build(BuildContext context) {
    final pages = [_buildHome(), _buildWorkouts(), const InboxScreen(), _buildProgress(), _buildSettings()];
    return Scaffold(
      body: SafeArea(child: pages[_tabIdx]),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _tabIdx,
        backgroundColor: Colors.white,
        indicatorColor: const Color(0xFFDFF553),
        onDestinationSelected: (i) => setState(() => _tabIdx = i),
        destinations: const [
          NavigationDestination(icon: Icon(Icons.home_outlined), selectedIcon: Icon(Icons.home), label: 'Home'),
          NavigationDestination(icon: Icon(Icons.fitness_center_outlined), selectedIcon: Icon(Icons.fitness_center), label: 'Workouts'),
          NavigationDestination(icon: Icon(Icons.chat_bubble_outline), selectedIcon: Icon(Icons.chat_bubble), label: 'Inbox'),
          NavigationDestination(icon: Icon(Icons.bar_chart_outlined), selectedIcon: Icon(Icons.bar_chart), label: 'Progress'),
          NavigationDestination(icon: Icon(Icons.settings_outlined), selectedIcon: Icon(Icons.settings), label: 'Settings'),
        ],
      ),
    );
  }

  Widget _buildHome() {
    final log = MyBodState.getTodayLog();
    final w = (meas['weight'] as num?)?.toDouble() ?? 72.0;
    final goal = (profile['goalWeightKg'] as num?)?.toDouble() ?? 78.0;
    final sleep = (log['sleepHrs'] as num?)?.toDouble() ?? 0.0;
    final dayPlan = schedule[_selectedDayIdx % schedule.length] as Map<String, dynamic>;

    return RefreshIndicator(
      onRefresh: _refreshFromWeb,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Good day, ${profile['name']}', style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w800)),
                  Text('${profile['phase']} • Week ${profile['planWeek'] ?? 1}', style: const TextStyle(fontSize: 12, color: Color(0xFF6E6E6A))),
                ],
              ),
              Row(
                children: [
                  IconButton(onPressed: _refreshFromWeb, icon: const Icon(Icons.sync), tooltip: 'Sync'),
                  IconButton(onPressed: _logout, icon: const Icon(Icons.logout), tooltip: 'Logout'),
                ],
              ),
            ],
          ),
          const SizedBox(height: 14),
          GridView.count(
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            crossAxisCount: 2,
            mainAxisSpacing: 10,
            crossAxisSpacing: 10,
            childAspectRatio: 1.9,
            children: [
              _miniStat('Calories', '${log['calories'] ?? 0} / ${profile['dailyCalorieTarget']}'),
              _miniStat('Water', '${log['waterMl'] ?? 0} / ${profile['dailyWaterTargetMl']} ml'),
              _miniStat('Sleep', '${sleep}h / ${profile['sleepTargetHrs'] ?? 8}h'),
              _miniStat('Weight', '$w kg → $goal kg'),
            ],
          ),
          const SizedBox(height: 14),
          Container(
            padding: const EdgeInsets.all(18),
            decoration: BoxDecoration(color: const Color(0xFFDFF553), borderRadius: BorderRadius.circular(22)),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('TODAY • ${dayPlan['day']} (${dayPlan['tag']})', style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w700)),
                const SizedBox(height: 4),
                Text('${dayPlan['label']}', style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w800)),
                const SizedBox(height: 10),
                ElevatedButton(
                  style: ElevatedButton.styleFrom(backgroundColor: const Color(0xFF171717), foregroundColor: Colors.white),
                  onPressed: () => setState(() => _tabIdx = 1),
                  child: const Text('Open Today\'s Workout →'),
                ),
              ],
            ),
          ),
          const SizedBox(height: 12),
          ListTile(
            tileColor: Colors.white,
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18)),
            leading: const Icon(Icons.local_drink_outlined),
            title: const Text('Lifestyle & Nutrition', style: TextStyle(fontWeight: FontWeight.w700)),
            subtitle: Text('Water: ${log['waterMl'] ?? 0}ml • Calories: ${log['calories'] ?? 0}'),
            trailing: const Icon(Icons.arrow_forward_ios, size: 14),
            onTap: () => Navigator.of(context).push(MaterialPageRoute(
              builder: (_) => Scaffold(
                appBar: AppBar(title: const Text('Lifestyle')),
                body: _buildLifestyle(),
              ),
            )),
          ),
        ],
      ),
    );
  }

  Widget _buildWorkouts() {
    final dayPlan = schedule[_selectedDayIdx % schedule.length] as Map<String, dynamic>;
    final exIds = List<String>.from(dayPlan['exerciseIds'] ?? []);
    final visible = _datePlanView
        ? routines.where((r) => exIds.contains(r['id'])).toList()
        : routines.where((r) => _filter == 'all' || r['split'] == _filter).toList();

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            const Text('Workouts', style: TextStyle(fontSize: 22, fontWeight: FontWeight.w800)),
            SegmentedButton<bool>(
              segments: [
                const ButtonSegment(value: true, label: Text('Date Plan')),
                ButtonSegment(value: false, label: Text('All (${routines.length})')),
              ],
              selected: {_datePlanView},
              onSelectionChanged: (s) => setState(() => _datePlanView = s.first),
            ),
          ],
        ),
        const SizedBox(height: 10),
        if (_datePlanView)
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            child: Row(
              children: List.generate(7, (offset) {
                final d = DateTime.now().add(Duration(days: offset));
                final idx = d.weekday - 1;
                final s = schedule[idx] as Map<String, dynamic>;
                final label = offset == 0 ? 'Today • ${s['tag']}' : '${s['day']} ${d.month}/${d.day} • ${s['tag']}';
                return Padding(
                  padding: const EdgeInsets.only(right: 6),
                  child: ChoiceChip(
                    label: Text(label, style: const TextStyle(fontSize: 11)),
                    selected: _selectedDayIdx == idx,
                    selectedColor: const Color(0xFFDFF553),
                    onSelected: (_) => setState(() => _selectedDayIdx = idx),
                  ),
                );
              }),
            ),
          )
        else
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            child: Row(
              children: ['all', 'warmup', 'push', 'pull', 'legs', 'cardio'].map((f) {
                return Padding(
                  padding: const EdgeInsets.only(right: 6),
                  child: ChoiceChip(
                    label: Text(f.toUpperCase(), style: const TextStyle(fontSize: 11)),
                    selected: _filter == f,
                    selectedColor: const Color(0xFFDFF553),
                    onSelected: (_) => setState(() => _filter = f),
                  ),
                );
              }).toList(),
            ),
          ),
        const SizedBox(height: 12),
        ...visible.map((r) {
          final idx = routines.indexOf(r);
          final photo = (r['defaultPhoto'] ?? '').toString();
          return GestureDetector(
            onTap: () => Navigator.of(context)
                .push(MaterialPageRoute(builder: (_) => ExerciseTrackerScreen(routineIndex: idx)))
                .then((_) => setState(() {})),
            child: Container(
              margin: const EdgeInsets.only(bottom: 12),
              decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(20)),
              clipBehavior: Clip.antiAlias,
              child: Row(
                children: [
                  if (photo.startsWith('assets/'))
                    Image.asset(photo, width: 95, height: 95, fit: BoxFit.cover)
                  else
                    Container(width: 95, height: 95, color: const Color(0xFF171717), child: const Icon(Icons.fitness_center, color: Color(0xFFDFF553))),
                  Expanded(
                    child: Padding(
                      padding: const EdgeInsets.all(12),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text('${r['badge']}', style: const TextStyle(fontSize: 11, color: Color(0xFF6E6E6A))),
                          Text('${r['title']}', style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w700)),
                          Text('${r['targetSets']}×${r['targetReps']} • ${r['weight']} kg • ${r['mode']}', style: const TextStyle(fontSize: 12)),
                        ],
                      ),
                    ),
                  ),
                  const Padding(padding: EdgeInsets.only(right: 12), child: Icon(Icons.arrow_forward_ios, size: 14)),
                ],
              ),
            ),
          );
        }),
      ],
    );
  }

  Widget _buildLifestyle() {
    final log = MyBodState.getTodayLog();
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        const Text('Lifestyle & Recovery', style: TextStyle(fontSize: 22, fontWeight: FontWeight.w800)),
        const SizedBox(height: 12),
        _counterCard('Water Intake', '${log['waterMl'] ?? 0} ml', [
          TextButton(onPressed: () { log['waterMl'] = ((log['waterMl'] as num?) ?? 0) + 250; MyBodState.syncWithServer(); setState(() {}); }, child: const Text('+250ml')),
          TextButton(onPressed: () { log['waterMl'] = ((log['waterMl'] as num?) ?? 0) + 500; MyBodState.syncWithServer(); setState(() {}); }, child: const Text('+500ml')),
        ]),
        _counterCard('Calories', '${log['calories'] ?? 0} kcal', [
          TextButton(onPressed: () { log['calories'] = ((log['calories'] as num?) ?? 0) + 300; MyBodState.syncWithServer(); setState(() {}); }, child: const Text('+300')),
          TextButton(onPressed: () { log['calories'] = ((log['calories'] as num?) ?? 0) + 600; MyBodState.syncWithServer(); setState(() {}); }, child: const Text('+600')),
        ]),
      ],
    );
  }

  Widget _buildProgress() {
    final log = MyBodState.getTodayLog();
    final sleep = (log['sleepHrs'] as num?)?.toDouble() ?? 0.0;
    final target = (profile['sleepTargetHrs'] as num?)?.toDouble() ?? 8.0;
    final logs = List<dynamic>.from(u['workoutLogs'] ?? []);

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        const Text('Progress & Physique', style: TextStyle(fontSize: 22, fontWeight: FontWeight.w800)),
        const SizedBox(height: 12),
        Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(20)),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text('Sleep Tracker', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700)),
                  Chip(
                    label: Text('${sleep}h / ${target}h', style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w700)),
                    backgroundColor: sleep >= 7.5 ? const Color(0xFFDFF553) : const Color(0xFFF6F7F5),
                  ),
                ],
              ),
              const SizedBox(height: 10),
              Wrap(
                spacing: 6,
                children: [6.0, 7.0, 7.5, 8.0, 9.0].map((h) {
                  return ChoiceChip(
                    label: Text('${h}h'),
                    selected: sleep == h,
                    selectedColor: const Color(0xFFDFF553),
                    onSelected: (_) {
                      log['sleepHrs'] = h;
                      MyBodState.syncWithServer();
                      setState(() {});
                    },
                  );
                }).toList(),
              ),
            ],
          ),
        ),
        const SizedBox(height: 12),
        Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(20)),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('Logged Sets (${logs.length})', style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700)),
              const SizedBox(height: 8),
              ...logs.reversed.take(10).map((l) => ListTile(
                dense: true,
                contentPadding: EdgeInsets.zero,
                title: Text('${l['title']}'),
                subtitle: Text('${l['date']} • ${l['reps']} reps @ ${l['weight']} kg'),
              )),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildSettings() {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        const Text('Settings & Identity', style: TextStyle(fontSize: 22, fontWeight: FontWeight.w800)),
        const SizedBox(height: 12),
        ListTile(
          tileColor: Colors.white,
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
          leading: const Icon(Icons.person),
          title: Text('${profile['name']} (${u['id']})'),
          subtitle: Text('Server: ${MyBodState.serverUrl}'),
        ),
        const SizedBox(height: 10),
        ListTile(
          tileColor: Colors.white,
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
          leading: const Icon(Icons.sync),
          title: const Text('Sync Now with Web Dashboard'),
          onTap: _refreshFromWeb,
        ),
        const SizedBox(height: 10),
        ListTile(
          tileColor: const Color(0xFFFEE2E2),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
          leading: const Icon(Icons.logout, color: Colors.red),
          title: const Text('Logout / Switch User', style: TextStyle(color: Colors.red, fontWeight: FontWeight.w700)),
          onTap: _logout,
        ),
      ],
    );
  }

  Widget _miniStat(String label, String val) {
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(16)),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Text(label, style: const TextStyle(fontSize: 11, color: Color(0xFF6E6E6A))),
          const SizedBox(height: 4),
          Text(val, style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w700)),
        ],
      ),
    );
  }

  Widget _counterCard(String title, String val, List<Widget> actions) {
    return Container(
      margin: const EdgeInsets.only(bottom: 10),
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(18)),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(title, style: const TextStyle(fontSize: 12, color: Color(0xFF6E6E6A))),
            Text(val, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w800)),
          ]),
          Row(children: actions),
        ],
      ),
    );
  }
}
