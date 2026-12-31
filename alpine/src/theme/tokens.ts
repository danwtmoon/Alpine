/** A single set of design tokens for every iPhone screen. */
export const colors = {
  background: '#0C1117',
  surface: '#141E27',
  surfaceRaised: '#1B2934',
  border: '#30404D',
  text: '#F4F8FA',
  muted: '#A8BAC7',
  accent: '#7CE4C6',
  accentInk: '#0C211C',
  notice: '#F3CD8B',
} as const;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const radii = { sm: 8, md: 16, lg: 24 } as const;
export const typeScale = { caption: 13, body: 16, heading: 22, title: 36 } as const;
