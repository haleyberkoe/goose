import { useId } from 'react';
import { SPIRAL } from './spiral';

/**
 * A faint grid behind the jellyfish on the "Start instantly" card. Strongest
 * on the right, fading out before the text. Hidden on narrow windows, where
 * the jellyfish is hidden too.
 */

const GRID = 24;

export default function MeshGridBackdrop() {
  const id = useId();
  const gridId = `${id}-grid`;
  const fadeId = `${id}-fade`;
  const maskId = `${id}-mask`;

  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 right-0 hidden h-full w-[70%] sm:block"
      preserveAspectRatio="xMaxYMid slice"
      viewBox={`0 0 ${GRID * 12} ${GRID * 7}`}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <pattern id={gridId} width={GRID} height={GRID} patternUnits="userSpaceOnUse">
          <path
            d={`M ${GRID} 0 L 0 0 0 ${GRID}`}
            fill="none"
            stroke={SPIRAL.blue}
            strokeOpacity="0.12"
            strokeWidth="1"
          />
        </pattern>
        <linearGradient id={fadeId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="white" stopOpacity="0" />
          <stop offset="45%" stopColor="white" stopOpacity="0.6" />
          <stop offset="100%" stopColor="white" stopOpacity="1" />
        </linearGradient>
        <mask id={maskId}>
          <rect width="100%" height="100%" fill={`url(#${fadeId})`} />
        </mask>
      </defs>

      <rect width="100%" height="100%" fill={`url(#${gridId})`} mask={`url(#${maskId})`} />
    </svg>
  );
}
