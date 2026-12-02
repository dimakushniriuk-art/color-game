import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart' show rootBundle;
import 'package:http/http.dart' as http;

import 'puzzle.dart';

// Same Supabase project as the web app and the admin panel (the publishable key is public by design).
const supabaseUrl = 'https://vcvboeioopplfqhqpqvf.supabase.co';
const supabaseAnonKey = 'sb_publishable_dcPyb3gwCap83RYt-mcWig__ypgYX5S';

/// One picture in the gallery, as returned by the get_catalog() RPC.
class Artwork {
  Artwork({
    required this.id,
    required this.title,
    required this.category,
    required this.difficulty,
    required this.artist,
    required this.year,
    required this.description,
    required this.packageUrl,
    required this.thumbUrl,
    required this.publishedAt,
    this.heightCm,
    this.widthCm,
  });

  final String id;
  final String title;
  final String category;
  final String difficulty;
  final String? artist;
  final String? year;
  final String? description;
  final String packageUrl;
  final String? thumbUrl;
  final DateTime publishedAt;
  /// Size of the original painting, from the admin panel (shown as "100 cm / 81 cm").
  final double? heightCm, widthCm;

  bool get isNew => DateTime.now().difference(publishedAt).inDays < 3;

  factory Artwork.fromJson(Map<String, dynamic> j) => Artwork(
        id: j['id'] as String,
        title: (j['title'] as String?) ?? 'Untitled',
        category: normalizeCategory(j['category'] as String?),
        difficulty: (j['difficulty'] as String?) ?? 'medio',
        artist: j['artist'] as String?,
        year: j['year'] as String?,
        description: (j['description'] as String?)?.isEmpty ?? true ? null : j['description'] as String,
        packageUrl: storageUrl(j['packagePath'] as String),
        thumbUrl: (j['thumbPath'] as String?) == null ? null : storageUrl(j['thumbPath'] as String),
        publishedAt: DateTime.parse(j['publishedAt'] as String),
        heightCm: _num(j['heightCm']),
        widthCm: _num(j['widthCm']),
      );

  /// Plain map for local storage (so My Works can show a picture without the network).
  Map<String, dynamic> toJson() => {
        'id': id,
        'title': title,
        'category': category,
        'difficulty': difficulty,
        'artist': artist,
        'year': year,
        'description': description,
        'packageUrl': packageUrl,
        'thumbUrl': thumbUrl,
        'publishedAt': publishedAt.toIso8601String(),
        'heightCm': heightCm,
        'widthCm': widthCm,
      };

  factory Artwork.fromStored(Map<String, dynamic> j) => Artwork(
        id: j['id'] as String,
        title: j['title'] as String,
        category: normalizeCategory(j['category'] as String?),
        difficulty: j['difficulty'] as String,
        artist: j['artist'] as String?,
        year: j['year'] as String?,
        description: j['description'] as String?,
        packageUrl: j['packageUrl'] as String,
        thumbUrl: j['thumbUrl'] as String?,
        publishedAt: DateTime.parse(j['publishedAt'] as String),
        heightCm: _num(j['heightCm']),
        widthCm: _num(j['widthCm']),
      );
}

double? _num(Object? v) => v is num ? v.toDouble() : v is String ? double.tryParse(v) : null;

/// "93 cm", "93.5 cm".
String formatCm(double v) => '${v == v.roundToDouble() ? v.toInt() : v.toStringAsFixed(1)} cm';

class Catalog {
  Catalog({required this.items, this.dailyId, this.nextAt});
  final List<Artwork> items;
  /// Picture chosen as "Disegno del giorno" in the admin calendar.
  final String? dailyId;
  /// When the next picture comes out, so the gallery can refresh then.
  final DateTime? nextAt;
}

/// Picture bundled with the app (asset:demo/...), used when the online catalogue
/// can't be reached, e.g. in the web demo. Package exported by the Studio.
const demoPrefix = 'asset:';

/// Copies of the pictures published in the admin panel (same ids and details), used when the
/// online catalogue can't be reached, e.g. in the web demo. Packages exported by the Studio.
final demoArtworks = [
  Artwork(
    id: 'a315bd12-f09a-457b-bd8e-bf41d05bc130',
    title: 'Madame Roulin Rocking the Cradle',
    category: 'Portrait',
    difficulty: 'medio',
    artist: 'Vincent van Gogh',
    year: '1889',
    description: null,
    packageUrl: '${demoPrefix}assets/demo/roulin/',
    thumbUrl: '${demoPrefix}assets/demo/roulin/thumb.jpg',
    publishedAt: DateTime.utc(2026, 12, 1, 11, 2),
    heightCm: 93,
    widthCm: 73,
  ),
];

String storageUrl(String path) =>
    '$supabaseUrl/storage/v1/object/public/artworks/${path.split('/').map(Uri.encodeComponent).join('/')}';

/// Loads the published pictures. Only pictures whose publish time has passed are returned.
Future<Catalog> fetchCatalog() async {
  final res = await http
      .post(
        Uri.parse('$supabaseUrl/rest/v1/rpc/get_catalog'),
        headers: {'apikey': supabaseAnonKey, 'content-type': 'application/json'},
        body: '{}',
      )
      .timeout(const Duration(seconds: 15));
  if (res.statusCode != 200) throw Exception('Catalogue not available (HTTP ${res.statusCode})');
  final j = jsonDecode(utf8.decode(res.bodyBytes)) as Map<String, dynamic>;
  final items = ((j['items'] as List?) ?? const []).map((e) => Artwork.fromJson(e as Map<String, dynamic>)).toList();
  return Catalog(
    items: items,
    dailyId: j['daily_id'] as String?,
    nextAt: j['next_at'] == null ? null : DateTime.parse(j['next_at'] as String),
  );
}

/// Gallery filters (requirements 5.2, 14.8): "All" plus the fixed categories, always shown.
const allCategory = 'All';
const galleryCategories = ['Portrait', 'Landscape', 'Still Life'];

/// Maps the category stored in the admin (any language or spelling) to one of [galleryCategories].
/// Anything else stays as is and is shown only under "All".
String normalizeCategory(String? raw) {
  final c = (raw ?? '').trim().toLowerCase();
  if (c.startsWith('portrait') || c.startsWith('ritratt') || c.startsWith('портрет')) return 'Portrait';
  if (c.startsWith('landscape') || c.startsWith('paesagg') || c.startsWith('пейзаж')) return 'Landscape';
  if (c.startsWith('still') || c.startsWith('natur') || c.startsWith('натюрморт')) return 'Still Life';
  return raw?.trim() ?? '';
}

/// Downloads the four package files of a picture and parses them in a background isolate.
Future<Puzzle> loadPuzzle(Artwork art) async {
  final base = art.packageUrl.endsWith('/') ? art.packageUrl : '${art.packageUrl}/';
  Future<Uint8List> get(String name) async {
    if (base.startsWith(demoPrefix)) {
      final data = await rootBundle.load(base.substring(demoPrefix.length) + name);
      return data.buffer.asUint8List(data.offsetInBytes, data.lengthInBytes);
    }
    final res = await http.get(Uri.parse(base + name)).timeout(const Duration(seconds: 30));
    if (res.statusCode != 200) throw Exception('$name: HTTP ${res.statusCode}');
    return res.bodyBytes;
  }

  final results = await Future.wait([
    get('palette.json'),
    get('regions.json'),
    get('regions_idmap.png'),
    get('outline.png').then<Uint8List?>((b) => b).catchError((_) => null),
    get('originale.jpg').then<Uint8List?>((b) => b).catchError((_) => null),
    get('linee.svg').then<Uint8List?>((b) => b).catchError((_) => null),
  ]);
  final raw = RawPackage(
    paletteJson: utf8.decode(results[0] as Uint8List),
    regionsJson: utf8.decode(results[1] as Uint8List),
    idmapPng: results[2] as Uint8List,
    outlinePng: results[3],
    originalJpg: results[4],
    linesSvg: results[5] == null ? null : utf8.decode(results[5] as Uint8List),
  );
  return compute(parsePackage, raw);
}
