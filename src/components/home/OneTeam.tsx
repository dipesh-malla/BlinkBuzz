/**
 * Research, development and design as three overlapping circles.
 * Where all three meet is the BlinkBuzz dot: what you meant to build.
 */
export default function OneTeam() {
  return (
    <figure className="relative mx-auto w-full max-w-[540px]">
      <svg viewBox="0 0 520 500" className="h-auto w-full" role="img" aria-labelledby="oneteam-title">
        <title id="oneteam-title">Research, development and design overlap. Where they meet is the product you meant to build.</title>
        <defs>
          <radialGradient id="ot-dot" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FFC08A" />
            <stop offset="50%" stopColor="#F28A3D" />
            <stop offset="100%" stopColor="#B85A18" />
          </radialGradient>
          <pattern id="ot-hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="9" stroke="#68756C" strokeWidth="1.3" opacity=".55" />
          </pattern>
        </defs>

        <clipPath id="ot-a"><circle cx="180" cy="180" r="150" /></clipPath>
        <clipPath id="ot-b"><circle cx="340" cy="180" r="150" /></clipPath>

        {/* Development: forest */}
        <circle cx="340" cy="180" r="150" fill="#14251D" />
        {/* Research: sage, darkening where it overlaps development */}
        <circle cx="180" cy="180" r="150" fill="#CFDACB" fillOpacity=".9" style={{ mixBlendMode: 'multiply' }} />
        {/* Design: hatched, drawn on top so it reads across both */}
        <circle cx="260" cy="318" r="150" fill="url(#ot-hatch)" />
        <circle cx="260" cy="318" r="150" fill="none" stroke="#68756C" strokeWidth="1.5" />
        {/* the place all three overlap */}
        <g clipPath="url(#ot-a)">
          <g clipPath="url(#ot-b)">
            <circle cx="260" cy="318" r="150" fill="#F28A3D" fillOpacity=".22" />
          </g>
        </g>
        <text x="98" y="150" className="fill-forest font-display" fontSize="22" fontWeight="600">Research</text>
        <text x="322" y="150" className="font-display" fill="#F5F3EC" fontSize="22" fontWeight="600">Development</text>
        <text x="260" y="420" textAnchor="middle" className="fill-forest font-display" fontSize="22" fontWeight="600">Design</text>

        {/* the meeting point */}
        <circle cx="260" cy="232" r="34" fill="#F28A3D" opacity=".25" className="ot-pulse" />
        <circle cx="260" cy="232" r="19" fill="url(#ot-dot)" />
        <ellipse cx="254" cy="225" rx="6" ry="4" fill="#fff" opacity=".5" />
      </svg>
      <figcaption className="mt-2 flex items-center justify-center gap-3 text-sm text-forest/70">
        <span className="h-2.5 w-2.5 rounded-full bg-citrus" aria-hidden="true" />
        Where they meet: the product you meant to build
      </figcaption>
    </figure>
  );
}
