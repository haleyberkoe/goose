import { useId, type ReactNode } from 'react';
import { SPIRAL } from './spiral';

/**
 * Small, playful illustrations for the onboarding option cards, drawn in the
 * Spiral gradient to match the Mesh LLM jellyfish: a computer under a house
 * roof for running models locally, and a nest of eggs for connecting a provider.
 */

const ANIMATIONS = `
  @keyframes option-cursor-blink { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }
  @keyframes option-steam {
    0% { opacity: 0; transform: translateY(3px); }
    40% { opacity: 0.8; }
    100% { opacity: 0; transform: translateY(-5px); }
  }
  @keyframes option-egg-wobble {
    0%, 70%, 100% { transform: rotate(0deg); }
    76% { transform: rotate(-9deg); }
    84% { transform: rotate(7deg); }
    92% { transform: rotate(-4deg); }
  }
  @keyframes option-glow { 0%, 100% { opacity: 0.4; } 50% { opacity: 0.8; } }
  .option-cursor { animation: option-cursor-blink 1.1s steps(1) infinite; }
  .option-steam { animation: option-steam 2.4s ease-out infinite; transform-box: fill-box; }
  .option-egg {
    animation: option-egg-wobble 3.6s ease-in-out infinite;
    transform-box: fill-box;
    transform-origin: 50% 100%;
  }
  .option-glow { animation: option-glow 3.2s ease-in-out infinite; }
  @media (prefers-reduced-motion: reduce) {
    .option-cursor, .option-steam, .option-egg, .option-glow { animation: none !important; }
  }
`;

function Frame({
  className,
  label,
  children,
}: {
  className: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className={`relative ${className}`}>
      <style>{ANIMATIONS}</style>
      <div
        aria-hidden="true"
        className="option-glow absolute inset-2 rounded-full blur-xl"
        style={{
          background: `radial-gradient(circle, ${SPIRAL.pink}55, ${SPIRAL.blue}2a 60%, transparent 75%)`,
        }}
      />
      <svg
        viewBox="0 0 64 64"
        role="img"
        aria-label={label}
        className="relative h-full w-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        {children}
      </svg>
    </div>
  );
}

/** A computer monitor under a house roof (it runs at home), with smoke from the chimney. */
export function HomeComputer({ className = 'h-12 w-12' }: { className?: string }) {
  const id = useId();
  const main = `${id}-main`;
  const deep = `${id}-deep`;

  return (
    <Frame className={className} label="A computer with a house roof">
      <defs>
        <linearGradient id={main} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={SPIRAL.pink} />
          <stop offset="100%" stopColor={SPIRAL.blue} />
        </linearGradient>
        <linearGradient id={deep} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={SPIRAL.blue} />
          <stop offset="100%" stopColor={SPIRAL.darkBlue} />
        </linearGradient>
      </defs>

      {/* Chimney smoke */}
      <path
        className="option-steam"
        d="M46 7c-1.6-1.6 1.6-3.2 0-4.8"
        fill="none"
        stroke={SPIRAL.pink}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        className="option-steam"
        style={{ animationDelay: '1.2s' }}
        d="M50 7c-1.6-1.6 1.6-3.2 0-4.8"
        fill="none"
        stroke={SPIRAL.blue}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* Chimney, then the roof over it */}
      <rect x="44" y="9" width="8" height="14" rx="1" fill={`url(#${deep})`} />
      <path
        d="M5 27 32 6l27 21Z"
        fill={`url(#${main})`}
        stroke={`url(#${main})`}
        strokeWidth="3"
        strokeLinejoin="round"
      />

      {/* Monitor */}
      <rect x="10" y="26" width="44" height="26" rx="3" fill={`url(#${deep})`} />
      <rect x="14" y="30" width="36" height="18" rx="1.5" fill="white" />
      {/* A little chat on screen, with a blinking cursor */}
      <rect x="17" y="33" width="16" height="3" rx="1.5" fill={SPIRAL.pink} opacity="0.75" />
      <rect x="26" y="38" width="20" height="3" rx="1.5" fill={SPIRAL.blue} opacity="0.75" />
      <rect x="17" y="43" width="10" height="3" rx="1.5" fill={SPIRAL.pink} opacity="0.75" />
      <rect
        className="option-cursor"
        x="28.5"
        y="43"
        width="1.6"
        height="3"
        rx="0.6"
        fill={SPIRAL.darkBlue}
      />

      {/* Stand */}
      <rect x="29" y="52" width="6" height="5" fill={`url(#${deep})`} />
      <rect x="21" y="57" width="22" height="3.5" rx="1.75" fill={`url(#${main})`} />
    </Frame>
  );
}

/** A nest holding three eggs that take turns wobbling. */
export function EggNest({ className = 'h-12 w-12' }: { className?: string }) {
  const id = useId();
  const egg = `${id}-egg`;
  const nest = `${id}-nest`;

  const eggs = [
    { cx: 21, cy: 35, rx: 7.5, ry: 9.5, delay: '0s' },
    { cx: 43, cy: 35, rx: 7.5, ry: 9.5, delay: '1.2s' },
    { cx: 32, cy: 31, rx: 8.5, ry: 11, delay: '2.4s' },
  ];

  return (
    <Frame className={className} label="A nest of eggs">
      <defs>
        <linearGradient id={egg} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={SPIRAL.pink} />
          <stop offset="100%" stopColor={SPIRAL.blue} />
        </linearGradient>
        <linearGradient id={nest} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={SPIRAL.blue} />
          <stop offset="100%" stopColor={SPIRAL.darkBlue} />
        </linearGradient>
      </defs>

      {eggs.map((e, i) => (
        <g key={i} className="option-egg" style={{ animationDelay: e.delay }}>
          <ellipse cx={e.cx} cy={e.cy} rx={e.rx} ry={e.ry} fill={`url(#${egg})`} />
          <ellipse
            cx={e.cx - e.rx * 0.35}
            cy={e.cy - e.ry * 0.4}
            rx={e.rx * 0.28}
            ry={e.ry * 0.22}
            fill="white"
            opacity="0.55"
          />
        </g>
      ))}

      {/* Nest bowl, with a few woven twigs */}
      <path
        d="M5 38c4 15 15 21 27 21s23-6 27-21c-8 4-17 6-27 6S13 42 5 38Z"
        fill={`url(#${nest})`}
      />
      <g fill="none" stroke="white" strokeOpacity="0.35" strokeWidth="1.4" strokeLinecap="round">
        <path d="M10 44c7 4 15 5 22 5s15-1 22-5" />
        <path d="M14 51c6 3 12 4 18 4s12-1 18-4" />
        <path d="M18 42l6 14M30 45l2 12M42 43l-4 13" />
      </g>
    </Frame>
  );
}
