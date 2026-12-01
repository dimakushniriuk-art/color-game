import 'package:material_ui/material_ui.dart';

import '../app_state.dart';
import '../data/catalog.dart';
import '../theme.dart';
import '../widgets/common.dart';
import 'in_progress_screen.dart';
import 'play_screen.dart';
import 'works_screen.dart';

class GalleryScreen extends StatefulWidget {
  const GalleryScreen({super.key});

  @override
  State<GalleryScreen> createState() => _GalleryScreenState();
}

class _GalleryScreenState extends State<GalleryScreen> {
  Catalog? _catalog;
  Object? _error;
  /// True when the online catalogue failed and the bundled demo picture is shown.
  bool _demo = false;
  String _category = allCategory;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() => _error = null);
    try {
      final c = await fetchCatalog();
      if (mounted) {
        setState(() {
          _catalog = c;
          _demo = false;
        });
      }
    } catch (e) {
      // Offline or blocked (web demo): fall back to the picture bundled with the app.
      if (mounted) {
        setState(() {
          _catalog = Catalog(items: demoArtworks, dailyId: demoArtworks.first.id);
          _demo = true;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final c = _catalog;
    return SafeArea(
      bottom: false,
      child: RefreshIndicator(
        onRefresh: _load,
        child: ListenableBuilder(
          listenable: appState,
          builder: (context, _) {
            final items = c?.items ?? const <Artwork>[];
            // Fixed set, always shown; an empty category opens empty (requirements 5.2).
            const categories = [allCategory, ...galleryCategories];
            final filtered = _category == allCategory ? items : items.where((a) => a.category == _category).toList();
            final daily = c == null ? null : items.where((a) => a.id == c.dailyId).firstOrNull ?? (items.isEmpty ? null : items.first);
            // The picture of the day leads the grid under "Tutti".
            final visible = daily == null || _category != allCategory ? filtered : [daily, ...filtered.where((a) => a.id != daily.id)];
            return CustomScrollView(
              slivers: [
                const SliverToBoxAdapter(child: ScreenTitle('Gallery')),
                if (_demo)
                  SliverToBoxAdapter(
                    child: Padding(
                      padding: const EdgeInsets.fromLTRB(24, 0, 24, 8),
                      child: Text('Demo version: the online catalogue is not reachable here, so the app shows a bundled copy of the published pictures.', style: AppText.bodyXS.copyWith(color: AppColors.textSecondary)),
                    ),
                  ),
                if (c == null && _error == null)
                  const SliverFillRemaining(child: Center(child: CircularProgressIndicator()))
                else if (_error != null)
                  SliverFillRemaining(
                    child: Center(
                      child: Padding(
                        padding: const EdgeInsets.all(24),
                        child: Column(mainAxisSize: MainAxisSize.min, children: [
                          Text('Could not load the pictures. Check your connection.', style: AppText.bodyM, textAlign: TextAlign.center),
                          const SizedBox(height: 12),
                          TextButton(onPressed: _load, child: Text('Try again', style: AppText.bodyS)),
                        ]),
                      ),
                    ),
                  )
                else if (items.isEmpty)
                  SliverFillRemaining(
                    child: Center(child: Text('No pictures here yet.', style: AppText.bodyXS)),
                  )
                else ...[
                  SliverToBoxAdapter(
                    child: SizedBox(
                      height: 56,
                      child: ListView(
                        scrollDirection: Axis.horizontal,
                        padding: const EdgeInsets.symmetric(horizontal: 24),
                        children: [
                          for (final cat in categories)
                            Padding(
                              padding: const EdgeInsets.only(right: 4),
                              child: FilterChipButton(
                                label: cat,
                                selected: cat == _category,
                                onTap: () => setState(() => _category = cat),
                              ),
                            ),
                        ],
                      ),
                    ),
                  ),
                  SliverPadding(
                    padding: const EdgeInsets.fromLTRB(24, 8, 24, 120),
                    sliver: SliverGrid(
                      gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                        crossAxisCount: 2,
                        mainAxisSpacing: 12,
                        crossAxisSpacing: 12,
                        childAspectRatio: 171 / 253,
                      ),
                      delegate: SliverChildBuilderDelegate(
                        (context, i) => PictureTile(art: visible[i], onTap: () => _open(visible[i])),
                        childCount: visible.length,
                      ),
                    ),
                  ),
                ],
              ],
            );
          },
        ),
      ),
    );
  }

  /// Not started opens the colouring screen, in progress the "In progress" screen,
  /// completed the painting detail (requirements 5.6).
  void _open(Artwork art) {
    final w = appState.work(art.id);
    final completed = w?.completed ?? false;
    final inProgress = w != null && !completed && w.filled.isNotEmpty;
    Navigator.of(context).push(MaterialPageRoute(
      builder: (_) => completed
          ? WorkDetailScreen(art: art)
          : inProgress
              ? InProgressScreen(art: art)
              : PlayScreen(art: art),
    ));
  }
}
