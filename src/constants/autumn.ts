/** Shared design tokens for the Login, Register and Dashboard screens. */

export const AutumnColors = {
  background: '#FFF8EF',
  primary: '#C65D2E',
  secondary: '#E89B45',
  text: '#49352A',
  muted: '#8A7668',
  card: '#FFFFFF',
  accent: '#D97732',
  border: '#F0DFCC',
  inputBackground: '#FFFCF8',
  error: '#B3261E',
  stem: '#7A3E1C',
} as const;

/** Cormorant Garamond faces loaded in the root layout. Body text uses the system font. */
export const AutumnFonts = {
  heading: 'CormorantGaramond_600SemiBold',
  display: 'CormorantGaramond_400Regular',
  italic: 'CormorantGaramond_400Regular_Italic',
} as const;

export const AutumnShadows = {
  card: '0px 12px 32px rgba(73, 53, 42, 0.10)',
  soft: '0px 4px 14px rgba(73, 53, 42, 0.08)',
} as const;

export const AutumnRadius = {
  input: 14,
  card: 24,
  pill: 999,
} as const;

export const Breakpoints = {
  tablet: 640,
  desktop: 1024,
} as const;
