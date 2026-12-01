import 'package:flutter_svg/flutter_svg.dart';
import 'package:material_ui/material_ui.dart';

import '../app_state.dart';
import '../data/catalog.dart';
import '../theme.dart';

/// Icon from the Figma set in assets/icons (exported SVGs, tinted to [color]).
class AppIcon extends StatelessWidget {
  const AppIcon(this.name, {super.key, this.size = 24, this.color = AppColors.textPrimary});
  final String name;
  final double size;
  final Color color;

  @override
  Widget build(BuildContext context) => SvgPicture.asset(
        'assets/icons/$name.svg',
        width: size,
        height: size,
        colorFilter: ColorFilter.mode(color, BlendMode.srcIn),
      );
}

/// Screen heading, Crimson 40 as in the Figma "Gallery / My Works / Profile" frames.
class ScreenTitle extends StatelessWidget {
  const ScreenTitle(this.text, {super.key});
  final String text;

  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.fromLTRB(24, 16, 24, 8),
        child: Text(text, style: AppText.titleS),
      );
}

/// Category chip: 44 high, pill shape, accent fill when selected (Figma TabItem).
class FilterChipButton extends StatelessWidget {
  const FilterChipButton({super.key, required this.label, required this.selected, required this.onTap});
  final String label;
  final bool selected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) => GestureDetector(
        onTap: onTap,
        child: AnimatedContainer(
          duration: const Duration(milliseconds: 200),
          height: 44,
          alignment: Alignment.center,
          padding: const EdgeInsets.symmetric(horizontal: 16),
          decoration: BoxDecoration(
            color: selected ? AppColors.surfaceAccent : Colors.transparent,
            borderRadius: BorderRadius.circular(100),
          ),
          child: Text(
            label,
            style: AppText.bodyL.copyWith(color: selected ? AppColors.textPrimary : AppColors.textSecondary),
          ),
        ),
      );
}

/// Picture tile, 171 x 253 in the grid with 24 px radius. Shows a check mark when completed.
class PictureTile extends StatelessWidget {
  const PictureTile({super.key, required this.art, required this.onTap});
  final Artwork art;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final work = appState.work(art.id);
    final completed = work?.completed ?? false;
    final preview = appState.preview(art.id);
    final started = work != null && (completed || work.filled.isNotEmpty) && preview != null;
    return GestureDetector(
      onTap: onTap,
      child: ClipRRect(
        borderRadius: BorderRadius.circular(24),
        child: Stack(
          fit: StackFit.expand,
          children: [
            // Started: the picture as coloured so far (or finished).
            // Not started: a black-and-white preview with the outline on top.
            started ? Image.memory(preview, fit: BoxFit.cover, gaplessPlayback: true) : _LineArt(art: art),
            if (completed)
              Positioned(
                top: 12,
                right: 12,
                child: Container(
                  width: 28,
                  height: 28,
                  decoration: const BoxDecoration(color: AppColors.surfaceInverse, shape: BoxShape.circle),
                  child: const Center(child: AppIcon('check', size: 18, color: AppColors.textInverse)),
                ),
              ),
          ],
        ),
      ),
    );
  }
}

/// Not-started tile: white background with only the package outline (outline.png, black lines).
/// The picture itself stays hidden until the user starts colouring.
class _LineArt extends StatelessWidget {
  const _LineArt({required this.art});
  final Artwork art;

  @override
  Widget build(BuildContext context) {
    final base = art.packageUrl.endsWith('/') ? art.packageUrl : '${art.packageUrl}/';
    return ColoredBox(color: Colors.white, child: _image('${base}outline.png'));
  }

  static Widget _image(String url) => url.startsWith(demoPrefix)
      ? Image.asset(url.substring(demoPrefix.length), fit: BoxFit.cover, filterQuality: FilterQuality.high)
      : Image.network(url, fit: BoxFit.cover, filterQuality: FilterQuality.high, errorBuilder: (_, _, _) => const SizedBox.shrink());
}

/// Pill button, 62 high (Figma "Continue" and "Colour Again").
class PillButton extends StatelessWidget {
  const PillButton({
    super.key,
    required this.label,
    required this.onTap,
    this.icon,
    this.background = AppColors.surfaceInverse,
    this.foreground = AppColors.textInverse,
  });
  final String label;
  final VoidCallback? onTap;
  final String? icon;
  final Color background;
  final Color foreground;

  @override
  Widget build(BuildContext context) => SizedBox(
        height: 62,
        child: Material(
          color: background,
          shape: const StadiumBorder(),
          clipBehavior: Clip.antiAlias,
          child: InkWell(
            onTap: onTap,
            customBorder: const StadiumBorder(),
            child: Padding(
              padding: EdgeInsets.only(left: icon == null ? 26 : 20, right: 26),
              child: Row(
                mainAxisSize: MainAxisSize.min,
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  if (icon != null) ...[
                    AppIcon(icon!, color: foreground),
                    const SizedBox(width: 12),
                  ],
                  Flexible(
                    child: Text(
                      label,
                      style: AppText.bodyL.copyWith(color: foreground),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      );
}

/// Round icon button, 62 x 62 (Figma ButtonIcon).
class RoundIconButton extends StatelessWidget {
  const RoundIconButton({
    super.key,
    required this.icon,
    required this.onTap,
    this.background = AppColors.surface,
    this.foreground = AppColors.textPrimary,
  });
  final String icon;
  final VoidCallback? onTap;
  final Color background;
  final Color foreground;

  @override
  Widget build(BuildContext context) => SizedBox(
        width: 62,
        height: 62,
        child: Material(
          color: background,
          shape: const CircleBorder(),
          clipBehavior: Clip.antiAlias,
          child: InkWell(
            onTap: onTap,
            customBorder: const CircleBorder(),
            child: Center(child: AppIcon(icon, color: foreground)),
          ),
        ),
      );
}

/// Floating tab bar, 283 wide, surface pill (Figma TabBar).
class FloatingTabBar extends StatelessWidget {
  const FloatingTabBar({super.key, required this.index, required this.onSelected});
  final int index;
  final ValueChanged<int> onSelected;

  static const _items = [
    ('gallery', 'Galleria'),
    ('works', 'I miei lavori'),
    ('profile', 'Profilo'),
  ];

  @override
  Widget build(BuildContext context) => Container(
        width: 283,
        padding: const EdgeInsets.all(4),
        decoration: BoxDecoration(color: AppColors.surface, borderRadius: BorderRadius.circular(100)),
        child: Row(
          children: [
            for (var i = 0; i < _items.length; i++)
              _TabButton(
                icon: _items[i].$1,
                label: _items[i].$2,
                selected: i == index,
                onTap: () => onSelected(i),
              ),
          ],
        ),
      );
}

class _TabButton extends StatelessWidget {
  const _TabButton({required this.icon, required this.label, required this.selected, required this.onTap});
  final String icon;
  final String label;
  final bool selected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) => Expanded(
        child: GestureDetector(
          onTap: onTap,
          child: AnimatedContainer(
            duration: const Duration(milliseconds: 200),
            height: 54,
            decoration: BoxDecoration(
              color: selected ? AppColors.bg : Colors.transparent,
              borderRadius: BorderRadius.circular(100),
            ),
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                AppIcon(icon),
                const SizedBox(height: 2),
                Text(label, style: AppText.tabLabel, maxLines: 1, overflow: TextOverflow.ellipsis),
              ],
            ),
          ),
        ),
      );
}

/// Figma "Panel" at the bottom of a picture: height and width of the original painting
/// on a soft dark fade. Shows nothing when the size is unknown.
class SizePanel extends StatelessWidget {
  const SizePanel({super.key, required this.art});
  final Artwork art;

  @override
  Widget build(BuildContext context) {
    final h = art.heightCm, w = art.widthCm;
    if (h == null && w == null) return const SizedBox.shrink();
    Widget item(String icon, double v) => Opacity(
          opacity: 0.6,
          child: Row(mainAxisSize: MainAxisSize.min, children: [
            AppIcon(icon, size: 24, color: AppColors.textPrimary),
            const SizedBox(width: 4),
            Text(formatCm(v), style: AppText.bodyXS),
          ]),
        );
    return Container(
      height: 44,
      decoration: const BoxDecoration(
        gradient: LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [Color(0x00171717), Color(0xB3171717)],
        ),
      ),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          if (h != null) item('height', h),
          if (h != null && w != null) const SizedBox(width: 12),
          if (w != null) item('width', w),
        ],
      ),
    );
  }
}
