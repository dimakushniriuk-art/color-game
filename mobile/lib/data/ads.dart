import 'dart:async';

import 'package:material_ui/material_ui.dart';

import '../theme.dart';

/// Outcome of a rewarded video (requirements 8.5).
enum AdResult {
  /// The SDK confirmed the whole video was watched: give the hint.
  completed,
  /// Closed early or not finished: no hint.
  dismissed,
  /// No video could be shown (no fill, no network, SDK error): no hint.
  unavailable,
}

/// Rewarded video for hints. The real ad SDK is not chosen yet (requirements 8.7), so the
/// app uses [PlaceholderRewardedAds] until a real implementation replaces [rewardedAds].
abstract class RewardedAds {
  Future<AdResult> show(BuildContext context);
}

RewardedAds rewardedAds = PlaceholderRewardedAds();

/// Stand-in for the ad SDK: a full-screen "video" with a countdown. Closing it before the
/// end counts as not watched, exactly like a real rewarded video.
class PlaceholderRewardedAds implements RewardedAds {
  static const seconds = 5;

  @override
  Future<AdResult> show(BuildContext context) async {
    final r = await Navigator.of(context).push<AdResult>(
      PageRouteBuilder(
        opaque: true,
        fullscreenDialog: true,
        pageBuilder: (_, _, _) => const _PlaceholderAd(),
      ),
    );
    return r ?? AdResult.dismissed;
  }
}

class _PlaceholderAd extends StatefulWidget {
  const _PlaceholderAd();

  @override
  State<_PlaceholderAd> createState() => _PlaceholderAdState();
}

class _PlaceholderAdState extends State<_PlaceholderAd> {
  int _left = PlaceholderRewardedAds.seconds;
  Timer? _timer;

  @override
  void initState() {
    super.initState();
    _timer = Timer.periodic(const Duration(seconds: 1), (t) {
      if (!mounted) return;
      setState(() => _left--);
      if (_left <= 0) {
        t.cancel();
        Navigator.of(context).pop(AdResult.completed);
      }
    });
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.black,
      body: SafeArea(
        child: Stack(
          children: [
            Center(
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: 32),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    const Icon(Icons.smart_display_outlined, size: 64, color: AppColors.textPrimary),
                    const SizedBox(height: 16),
                    Text('Rewarded video', style: AppText.bodyL, textAlign: TextAlign.center),
                    const SizedBox(height: 8),
                    Text(
                      'Ad placeholder: the ad service is not connected yet.\nYour hint unlocks in $_left s.',
                      style: AppText.bodyXS.copyWith(color: AppColors.textSecondary),
                      textAlign: TextAlign.center,
                    ),
                  ],
                ),
              ),
            ),
            Positioned(
              top: 8,
              right: 16,
              child: IconButton(
                icon: const Icon(Icons.close, color: AppColors.textPrimary),
                onPressed: () => Navigator.of(context).pop(AdResult.dismissed),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
