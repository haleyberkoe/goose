/** Spiral brand palette used by the new onboarding prototype. */
export const SPIRAL = {
  pink: '#FF00FF',
  blue: '#0000FF',
  darkBlue: '#100F51',
} as const;

/** "Main" gradient: pink to blue. */
export const SPIRAL_MAIN_GRADIENT = `linear-gradient(110deg, ${SPIRAL.pink}, ${SPIRAL.blue})`;

/**
 * A "living" gradient for primary buttons: a wide strip of Spiral colors that
 * slides behind the button, holding on each look for a moment before moving on
 * (pink to blue, then blue to dark blue, then blue to pink, and back).
 */
export const SPIRAL_LIVE_KEYFRAMES = `
  @keyframes spiral-live-shift {
    0%, 22% { background-position: 0% 50%; box-shadow: 0 8px 24px -8px ${SPIRAL.pink}; }
    38%, 60% { background-position: 50% 50%; box-shadow: 0 8px 24px -8px ${SPIRAL.blue}; }
    76%, 100% { background-position: 100% 50%; box-shadow: 0 8px 24px -8px ${SPIRAL.pink}; }
  }
  @media (prefers-reduced-motion: reduce) {
    .spiral-live { animation: none !important; }
  }
`;

export const SPIRAL_LIVE_STYLE = {
  backgroundImage: `linear-gradient(110deg, ${SPIRAL.pink}, ${SPIRAL.blue}, ${SPIRAL.darkBlue}, ${SPIRAL.blue}, ${SPIRAL.pink})`,
  backgroundSize: '400% 100%',
  boxShadow: `0 8px 24px -8px ${SPIRAL.pink}`,
  animation: 'spiral-live-shift 7s ease-in-out infinite alternate',
} as const;
