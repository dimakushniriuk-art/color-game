import 'package:google_fonts/google_fonts.dart';
import 'package:material_ui/material_ui.dart';

/// Design tokens from the Figma file "Color Game", page "Color App" (dark theme).
class AppColors {
  static const bg = Color(0xFF171717);
  static const surface = Color(0xFF2D2D2D);
  static const surfaceInverse = Color(0xFFF4F4F4);
  static const accent = Color(0xFFB44333);
  static const textPrimary = Color(0xFFF4F4F4);
  static const textSecondary = Color(0xFF9C9C9C);
  static const textInverse = Color(0xFF171717);
  static const textDisabled = Color(0xFF474747);
  static const yellow = Color(0xFFEEB50B);
  static const grey = Color(0xFF8B8B8B);
  static const beige = Color(0xFFFFF0DD);
  static const primaryPressed = Color(0xFFEDEDED);
  static const secondaryPressed = Color(0xFF262626);
  static const disabled = Color(0xFF1C1C1C);
}

/// Typography from the Figma "Text" section: Crimson Text for titles, Outfit for everything else.
class AppText {
  static TextStyle titleS = GoogleFonts.crimsonText(fontSize: 40, height: 1.3, color: AppColors.textPrimary);
  static TextStyle titleXS = GoogleFonts.crimsonText(fontSize: 32, height: 1.2, color: AppColors.textPrimary);
  static TextStyle bodyL = GoogleFonts.outfit(fontSize: 17, height: 1.3, fontWeight: FontWeight.w500, color: AppColors.textPrimary);
  static TextStyle bodyM = GoogleFonts.outfit(fontSize: 17, height: 1.3, color: AppColors.textPrimary);
  static TextStyle bodyS = GoogleFonts.outfit(fontSize: 14, height: 1.3, fontWeight: FontWeight.w500, color: AppColors.textPrimary);
  static TextStyle bodyXS = GoogleFonts.outfit(fontSize: 14, height: 1.3, color: AppColors.textSecondary);
  static TextStyle captionS = GoogleFonts.outfit(
      fontSize: 12, height: 1.3, fontWeight: FontWeight.w500, letterSpacing: 1, color: AppColors.textSecondary);
  static TextStyle captionXS = GoogleFonts.outfit(fontSize: 11, height: 1.2, fontWeight: FontWeight.w500, color: AppColors.textPrimary);
  static TextStyle digit(double size, Color color) =>
      GoogleFonts.outfit(fontSize: size, height: 1.2, fontWeight: FontWeight.w500, color: color);
}

ThemeData buildTheme() {
  final base = ThemeData(brightness: Brightness.dark, useMaterial3: true);
  return base.copyWith(
    scaffoldBackgroundColor: AppColors.bg,
    colorScheme: const ColorScheme.dark(
      surface: AppColors.bg,
      primary: AppColors.surfaceInverse,
      onPrimary: AppColors.textInverse,
      secondary: AppColors.accent,
    ),
    textTheme: GoogleFonts.outfitTextTheme(base.textTheme).apply(
      bodyColor: AppColors.textPrimary,
      displayColor: AppColors.textPrimary,
    ),
    snackBarTheme: SnackBarThemeData(
      backgroundColor: AppColors.surface,
      contentTextStyle: AppText.bodyS,
      behavior: SnackBarBehavior.floating,
    ),
  );
}
