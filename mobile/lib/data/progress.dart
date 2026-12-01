import 'dart:convert';

import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'catalog.dart';

/// Progress of one picture, stored only on this device (no accounts, per the spec).
class Work {
  Work({required this.art, required this.total, List<int>? filled, this.completed = false})
      : filled = filled ?? <int>[];

  final Artwork art;
  final int total;
  /// Region indices already coloured.
  final List<int> filled;
  bool completed;

  double get fraction => total == 0 ? 0 : filled.length / total;

  Map<String, dynamic> toJson() => {
        'art': art.toJson(),
        'total': total,
        'filled': filled,
        'completed': completed,
      };

  factory Work.fromJson(Map<String, dynamic> j) => Work(
        art: Artwork.fromStored(j['art'] as Map<String, dynamic>),
        total: j['total'] as int,
        filled: (j['filled'] as List).cast<int>(),
        completed: j['completed'] as bool,
      );
}

/// Settings shown in Profile (defaults from the Android spec, section 12).
class Settings {
  bool vibration = true;
  bool switchColor = true;
  bool colorLeft = false;
}

/// Local app state: works in progress, settings and the free-hint counter.
class AppState extends ChangeNotifier {
  static const _worksKey = 'works_v1';
  static const _settingsKey = 'settings_v1';
  static const _hintsKey = 'hints_v1';

  final Map<String, Work> _works = {};
  /// Small PNG of each started work as it looks now (progress, or the finished picture).
  final Map<String, Uint8List> _previews = {};
  static const _previewPrefix = 'preview_v1_';
  final Settings settings = Settings();
  int hints = 1;

  SharedPreferences? _prefs;

  Iterable<Work> get works => _works.values;
  Work? work(String id) => _works[id];
  Uint8List? preview(String id) => _previews[id];

  /// Stores the gallery preview of a work (called when leaving the picture and on completion).
  Future<void> savePreview(String id, Uint8List png) async {
    _previews[id] = png;
    await _prefs?.setString('$_previewPrefix$id', base64Encode(png));
    notifyListeners();
  }

  Future<void> _dropPreview(String id) async {
    _previews.remove(id);
    await _prefs?.remove('$_previewPrefix$id');
  }
  int get completedCount => _works.values.where((w) => w.completed).length;
  /// Sum of coloured regions across all works ("Colour areas" in Profile).
  int get colouredAreas => _works.values.fold(0, (s, w) => s + w.filled.length);

  Future<void> load() async {
    _prefs = await SharedPreferences.getInstance();
    try {
      final raw = _prefs!.getString(_worksKey);
      if (raw != null) {
        for (final e in (jsonDecode(raw) as Map<String, dynamic>).entries) {
          _works[e.key] = Work.fromJson(e.value as Map<String, dynamic>);
        }
      }
      final s = _prefs!.getString(_settingsKey);
      if (s != null) {
        final m = jsonDecode(s) as Map<String, dynamic>;
        settings
          ..vibration = m['vibration'] as bool? ?? settings.vibration
          ..switchColor = m['switchColor'] as bool? ?? settings.switchColor
          ..colorLeft = m['colorLeft'] as bool? ?? settings.colorLeft;
      }
      hints = _prefs!.getInt(_hintsKey) ?? hints;
      for (final id in _works.keys) {
        final b64 = _prefs!.getString('$_previewPrefix$id');
        if (b64 != null) _previews[id] = base64Decode(b64);
      }
    } catch (_) {
      // Corrupt local data: start clean rather than crash.
    }
    notifyListeners();
  }

  Future<void> _saveWorks() async {
    final map = {for (final e in _works.entries) e.key: e.value.toJson()};
    await _prefs?.setString(_worksKey, jsonEncode(map));
  }

  /// Saves the coloured regions of a picture after each fill.
  Future<void> saveProgress(Artwork art, int total, List<int> filled) async {
    final w = _works[art.id] ?? Work(art: art, total: total);
    _works[art.id] = Work(art: art, total: total, filled: List.of(filled), completed: w.completed);
    await _saveWorks();
    notifyListeners();
  }

  Future<void> markCompleted(Artwork art, int total, List<int> filled) async {
    _works[art.id] = Work(art: art, total: total, filled: List.of(filled), completed: true);
    await _saveWorks();
    notifyListeners();
  }

  /// "Colour again": forget the colours and start over.
  Future<void> restart(String id) async {
    final w = _works[id];
    if (w == null) return;
    _works[id] = Work(art: w.art, total: w.total);
    await _dropPreview(id);
    await _saveWorks();
    notifyListeners();
  }

  Future<void> delete(String id) async {
    _works.remove(id);
    await _dropPreview(id);
    await _saveWorks();
    notifyListeners();
  }

  Future<void> updateSettings() async {
    await _prefs?.setString(
      _settingsKey,
      jsonEncode({'vibration': settings.vibration, 'switchColor': settings.switchColor, 'colorLeft': settings.colorLeft}),
    );
    notifyListeners();
  }

  /// Spends one free hint. Returns false when none is left.
  Future<bool> useHint() async {
    if (hints <= 0) return false;
    hints--;
    await _prefs?.setInt(_hintsKey, hints);
    notifyListeners();
    return true;
  }
}
