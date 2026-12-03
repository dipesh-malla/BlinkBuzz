/**
 * The BlinkBuzz "B" as a large extruded object: the same shapes are stacked
 * in darker greens to give depth, with the orange dot as a floating sphere.
 */
const DEPTH = 18;

function Shapes({ stroke, fill }: { stroke: string; fill: string }) {
  return (
    <>
      <rect x="70" y="40" width="58" height="200" rx="4" fill={fill} />
      <path d="M100 68H168C218 68 246 98 246 134C246 170 221 196 184 196" stroke={stroke} strokeWidth="58" strokeLinejoin="round" fill="none" />
      <circle cx="190" cy="282" r="86" stroke={stroke} strokeWidth="58" fill="none" />
    </>
  );
}

export default function HeroMark() {
  const layers = Array.from({ length: DEPTH }, (_, i) => DEPTH - i);
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[560px]" aria-hidden="true">
      {/* soft sage disc behind the mark */}
      <div className="absolute inset-[6%] rounded-full bg-sage" />
      <div className="absolute inset-[18%] rounded-full border border-forest/10" />

      <svg viewBox="0 0 420 420" className="absolute inset-0 h-full w-full overflow-visible">
        <defs>
          <radialGradient id="sphere" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FFC08A" />
            <stop offset="45%" stopColor="#F28A3D" />
            <stop offset="100%" stopColor="#B85A18" />
          </radialGradient>
          <linearGradient id="face" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#24443A" />
            <stop offset="100%" stopColor="#14251D" />
          </linearGradient>
          <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="10" />
          </filter>
        </defs>

        <g transform="translate(46 8) rotate(-8 210 210)">
          {/* ground shadow */}
          <ellipse cx="190" cy="392" rx="120" ry="14" fill="#14251D" opacity=".18" filter="url(#shadow)" />
          {/* extrusion */}
          {layers.map((i) => (
            <g key={i} transform={`translate(${i * 0.9} ${i * 0.9})`}>
              <Shapes stroke={i > DEPTH / 2 ? '#0D1813' : '#112019'} fill={i > DEPTH / 2 ? '#0D1813' : '#112019'} />
            </g>
          ))}
          {/* front face */}
          <Shapes stroke="url(#face)" fill="url(#face)" />
          {/* highlight edge */}
          <rect x="70" y="40" width="4" height="200" fill="#F5F3EC" opacity=".12" />
          {/* the orange dot, floating out of the ring */}
          <g className="float">
            <circle cx="190" cy="282" r="30" fill="url(#sphere)" />
            <ellipse cx="180" cy="270" rx="9" ry="6" fill="#fff" opacity=".45" />
          </g>
        </g>
      </svg>
    </div>
  );
}
