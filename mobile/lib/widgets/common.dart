import 'package:material_ui/material_ui.dart';

import '../app_state.dart';
import '../data/catalog.dart';
import '../theme.dart';

class ScreenTitle extends StatelessWidget {
  const ScreenTitle(this.text, {super.key});
  final String text;

  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.fromLTRB(24, 16, 24, 8),
        child: Text(text, style: AppText.titleS),
      );
}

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
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
          decoration: BoxDecoration(
            color: selected ? AppColors.accent : AppColors.surface,
            borderRadius: BorderRadius.circular(20),
          ),
          child: Text(label, style: AppText.bodyS.copyWith(color: AppColors.textPrimary)),
        ),
      );
}

/// Thumbnail with the work's status (not started / in progress / completed).
class PictureTile extends StatelessWidget {
  const PictureTile({super.key, required this.art, required this.onTap});
  final Artwork art;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final work = appState.work(art.id);
    final completed = work?.completed ?? false;
    return GestureDetector(
      onTap: onTap,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Expanded(
            child: ClipRRect(
              borderRadius: BorderRadius.circular(8),
              child: Stack(
                fit: StackFit.expand,
                children: [
                  art.thumbUrl == null
                      ? const ColoredBox(color: AppColors.surface)
                      : Image.network(art.thumbUrl!, fit: BoxFit.cover, errorBuilder: (_, _, _) => const ColoredBox(color: AppColors.surface)),
                  if (completed)
                    const Positioned(
                      top: 8,
                      right: 8,
                      child: CircleAvatar(radius: 12, backgroundColor: AppColors.surfaceInverse, child: Icon(Icons.check, size: 16, color: AppColors.textInverse)),
                    ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 8),
          Text(art.title, style: AppText.bodyS, maxLines: 1, overflow: TextOverflow.ellipsis),
          Text(
            completed ? 'Completato' : (work == null || work.filled.isEmpty ? 'Non iniziato' : '${(work.fraction * 100).round()}%'),
            style: AppText.bodyXS,
          ),
        ],
      ),
    );
  }
}

/// "Disegno del giorno" card at the top of the gallery.
class DailyCard extends StatelessWidget {
  const DailyCard({super.key, required this.art, required this.onTap});
  final Artwork art;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) => GestureDetector(
        onTap: onTap,
        child: Container(
          margin: const EdgeInsets.only(bottom: 8),
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(color: AppColors.surface, borderRadius: BorderRadius.circular(8)),
          child: Row(
            children: [
              SizedBox(
                width: 72,
                height: 96,
                child: ClipRRect(
                  borderRadius: BorderRadius.circular(6),
                  child: art.thumbUrl == null ? const ColoredBox(color: AppColors.bg) : Image.network(art.thumbUrl!, fit: BoxFit.cover),
                ),
              ),
              const SizedBox(width: 16),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('DISEGNO DEL GIORNO', style: AppText.captionS),
                    const SizedBox(height: 4),
                    Text(art.title, style: AppText.titleXS, maxLines: 2, overflow: TextOverflow.ellipsis),
                    if (art.artist != null) Text(art.artist!, style: AppText.bodyXS),
                  ],
                ),
              ),
            ],
          ),
        ),
      );
}

/// Full-width button in the accent colour or the neutral style.
class PrimaryButton extends StatelessWidget {
  const PrimaryButton({super.key, required this.label, required this.onTap, this.icon});
  final String label;
  final VoidCallback? onTap;
  final IconData? icon;

  @override
  Widget build(BuildContext context) => SizedBox(
        width: double.infinity,
        height: 52,
        child: FilledButton.icon(
          onPressed: onTap,
          icon: icon == null ? const SizedBox.shrink() : Icon(icon, size: 20),
          label: Text(label, style: AppText.bodyL.copyWith(color: AppColors.textInverse)),
          style: FilledButton.styleFrom(
            backgroundColor: AppColors.surfaceInverse,
            foregroundColor: AppColors.textInverse,
            disabledBackgroundColor: AppColors.disabled,
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
          ),
        ),
      );
}
