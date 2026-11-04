import jellyLogo from './assets/mesh-llm-jelly.png';
import { SPIRAL } from './spiral';

/**
 * The Mesh LLM jellyfish logo (mesh/website/src/assets/images/jelly-logo-color.png
 * from https://github.com/Mesh-LLM/mesh-llm, Apache-2.0). The official image
 * is used as a stencil so its shape stays exact, and filled with the Spiral
 * gradient instead of its usual blue. It floats gently with a soft glow.
 */
export default function MeshJellyfish({ className = 'w-28 h-28' }: { className?: string }) {
  const stencil = {
    WebkitMaskImage: `url(${jellyLogo})`,
    maskImage: `url(${jellyLogo})`,
    WebkitMaskSize: 'contain',
    maskSize: 'contain',
    WebkitMaskRepeat: 'no-repeat',
    maskRepeat: 'no-repeat',
    WebkitMaskPosition: 'center',
    maskPosition: 'center',
  } as const;

  return (
    <div className={`relative ${className}`}>
      <style>{`
        @keyframes mesh-jelly-float {
          0%, 100% { transform: translateY(0) scaleY(1); }
          50% { transform: translateY(-6px) scaleY(1.03); }
        }
        @keyframes mesh-jelly-glow {
          0%, 100% { opacity: 0.45; }
          50% { opacity: 0.85; }
        }
        @media (prefers-reduced-motion: reduce) {
          .mesh-jelly-float, .mesh-jelly-glow { animation: none !important; }
        }
      `}</style>
      <div
        className="mesh-jelly-glow absolute inset-3 rounded-full blur-2xl"
        style={{
          background: `radial-gradient(circle, ${SPIRAL.pink}66, ${SPIRAL.blue}33 60%, transparent 75%)`,
          animation: 'mesh-jelly-glow 3.2s ease-in-out infinite',
        }}
      />
      <div
        role="img"
        aria-label="Mesh LLM"
        className="mesh-jelly-float relative h-full w-full"
        style={{
          ...stencil,
          background: `linear-gradient(165deg, ${SPIRAL.pink} 10%, ${SPIRAL.blue} 85%)`,
          animation: 'mesh-jelly-float 3.2s ease-in-out infinite',
          transformOrigin: '50% 30%',
        }}
      />
    </div>
  );
}
