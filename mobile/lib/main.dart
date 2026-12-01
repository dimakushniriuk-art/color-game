import 'package:material_ui/material_ui.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import 'package:google_fonts/google_fonts.dart';

import 'app_state.dart';
import 'screens/gallery_screen.dart';
import 'screens/profile_screen.dart';
import 'screens/works_screen.dart';
import 'theme.dart';
import 'widgets/common.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  // Fonts are bundled in assets/google_fonts, so the app never downloads them.
  GoogleFonts.config.allowRuntimeFetching = false;
  LicenseRegistry.addLicense(() async* {
    for (final f in ['OFL-Outfit.txt', 'OFL-CrimsonText.txt']) {
      yield LicenseEntryWithLineBreaks(['google_fonts'], await rootBundle.loadString('assets/google_fonts/$f'));
    }
  });
  SystemChrome.setPreferredOrientations([DeviceOrientation.portraitUp]);
  await appState.load();
  runApp(const ColourApp());
}

class ColourApp extends StatelessWidget {
  const ColourApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Color Game',
      debugShowCheckedModeBanner: false,
      theme: buildTheme(),
      home: const _Shell(),
    );
  }
}

/// Three pages with the floating tab bar at the bottom (Figma: Gallery, My Works, Profile).
class _Shell extends StatefulWidget {
  const _Shell();

  @override
  State<_Shell> createState() => _ShellState();
}

class _ShellState extends State<_Shell> {
  int _index = 0;

  static const _pages = [GalleryScreen(), WorksScreen(), ProfileScreen()];

  @override
  Widget build(BuildContext context) {
    final bottom = MediaQuery.paddingOf(context).bottom;
    return Scaffold(
      body: Stack(
        children: [
          IndexedStack(index: _index, children: _pages),
          Positioned(
            left: 0,
            right: 0,
            bottom: 21 + bottom,
            child: Center(
              child: FloatingTabBar(index: _index, onSelected: (i) => setState(() => _index = i)),
            ),
          ),
        ],
      ),
    );
  }
}
