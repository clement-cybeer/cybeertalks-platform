const bottles = [
  { x: 113, y: 189, color: "#ED63B7" },
  { x: 146, y: 182, color: "#FFCB64" },
  { x: 181, y: 193, color: "#7A8FFF" },
  { x: 214, y: 181, color: "#58E5C5" },
  { x: 249, y: 191, color: "#EB8AFF" },
  { x: 284, y: 184, color: "#FF925B" },
  { x: 119, y: 250, color: "#70CFFF" },
  { x: 155, y: 242, color: "#A579FF" },
  { x: 191, y: 246, color: "#FFB755" },
  { x: 228, y: 241, color: "#FF72AD" },
  { x: 264, y: 249, color: "#6EE4BC" },
];

export function NeonBar() {
  return (
    <svg viewBox="0 0 640 440" role="img" aria-labelledby="neon-bar-title" className="block h-auto w-full">
      <title id="neon-bar-title">Bar neón con tres lámparas y gente charlando junto a la barra</title>
      <defs>
        <linearGradient id="bar-wall" x2="0.9" y2="1">
          <stop stopColor="#221048" />
          <stop offset="1" stopColor="#100822" />
        </linearGradient>
        <radialGradient id="bar-light">
          <stop stopColor="#FBB354" stopOpacity=".48" />
          <stop offset="1" stopColor="#FBB354" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="bar-counter" x2="0" y2="1">
          <stop stopColor="#382052" />
          <stop offset="1" stopColor="#1B102E" />
        </linearGradient>
        <filter id="bar-neon-glow" x="-.5" y="-1" width="2" height="3">
          <feGaussianBlur stdDeviation="7" />
        </filter>
        <path id="bar-bottle" d="M7 0h8v13l5 8v19H2V21l5-8Z" />
        <path id="bar-stool" d="M-23 0h46M-15 2l-5 35M15 2l5 35M-18 25h36" />
        <path id="bar-glass" d="M0 0h13l-2 17H2ZM13 3h4v8h-5" />
      </defs>

      <path fill="url(#bar-wall)" d="M0 0h640v440H0z" />
      <path fill="#150C2E" d="M0 373h640v67H0z" />
      <path d="M31 373V106a24 24 0 0 1 24-24h530a24 24 0 0 1 24 24v267" fill="none" stroke="#432563" strokeWidth="2" />

      {[141, 321, 501].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <ellipse cy="122" rx="105" ry="76" fill="url(#bar-light)" />
          <path d="M0 0v48" stroke="#CE8D66" strokeWidth="2" />
          <path d="M-9 47h18l22 24h-62z" fill="#CB7846" />
          <path d="M-31 71h62" stroke="#FFD491" strokeWidth="3" strokeLinecap="round" />
          <ellipse cy="73" rx="10" ry="3" fill="#FFE5B0" />
        </g>
      ))}

      <rect x="87" y="160" width="247" height="139" rx="10" fill="#160E32" stroke="#75519D" strokeWidth="2" />
      <path d="M96 232h229M96 290h229" fill="none" stroke="#B26DEA" strokeWidth="4" opacity=".8" />
      {bottles.map(({ x, y, color }) => (
        <g key={x} transform={`translate(${x} ${y})`} color={color}>
          <use href="#bar-bottle" fill="currentColor" fillOpacity=".24" stroke="currentColor" strokeWidth="1.5" />
          <path d="M6 28h10" stroke="currentColor" strokeWidth="2" />
        </g>
      ))}

      <g transform="translate(431 146)">
        <g fill="#F472FF" stroke="#F472FF" filter="url(#bar-neon-glow)" opacity=".8">
          <rect x="-18" y="-38" width="154" height="69" rx="14" fill="none" strokeWidth="6" />
          <text x="59" y="12" textAnchor="middle" stroke="none" fontSize="45" fontWeight="800" letterSpacing="7">BAR</text>
        </g>
        <rect x="-18" y="-38" width="154" height="69" rx="14" fill="none" stroke="#C776FD" strokeWidth="2" />
        <text x="59" y="12" textAnchor="middle" fill="#FFC2F4" fontSize="45" fontWeight="800" letterSpacing="7">BAR</text>
      </g>

      <path d="M47 319h546v58H47z" fill="url(#bar-counter)" />
      <path d="M47 334h546m-546 41h546" stroke="#9952B0" strokeOpacity=".6" strokeWidth="2" />
      <rect x="40" y="310" width="560" height="11" rx="5" fill="#B774AA" />
      <path d="M44 312h552" stroke="#F8AF80" strokeWidth="2" strokeOpacity=".8" />
      <g fill="none" stroke="#895993" strokeWidth="4" strokeLinecap="round">
        <use href="#bar-stool" x="113" y="384" />
        <use href="#bar-stool" x="320" y="384" />
        <use href="#bar-stool" x="531" y="384" />
      </g>

      <g strokeLinejoin="round">
        <g fill="#251538" stroke="#AD65A4" strokeWidth="2">
          <path d="M144 319c1-32 10-53 34-56 24-3 40 14 43 41l-2 15z" />
          <circle cx="179" cy="248" r="20" />
          <path d="M366 319c3-39 16-57 43-57 23 0 40 22 42 57z" />
          <circle cx="410" cy="242" r="21" />
        </g>
        <g fill="#35204D" stroke="#9D80ED" strokeWidth="2">
          <path d="M248 319c4-42 23-58 45-56 26 3 39 22 41 56z" />
          <circle cx="293" cy="244" r="21" />
          <path d="M480 319c2-29 17-49 42-49 23 0 36 20 40 49z" />
          <circle cx="520" cy="250" r="20" />
        </g>
        <path d="m199 282 26 20 27-9m63-11 20 18 21-9m75-11 25 21 22-12" fill="none" stroke="#C69ADD" strokeWidth="4" strokeLinecap="round" />
        <g fill="#F5B82E" fillOpacity=".32" stroke="#FFC687" strokeWidth="1.6" strokeLinejoin="round">
          <use href="#bar-glass" x="241" y="274" />
          <use href="#bar-glass" x="351" y="272" />
          <use href="#bar-glass" x="473" y="271" />
        </g>
      </g>
    </svg>
  );
}

export function PodcastArtwork() {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/15 bg-linear-to-br from-[#EC4899] via-[#F97316] to-[#FACC15] shadow-xl">
      <svg viewBox="0 0 320 320" role="img" aria-labelledby="podcast-art-title" className="block h-auto w-full">
        <title id="podcast-art-title">Podcast de Cybeertalks con ondas de audio y tres siluetas</title>
        <g stroke="#19123D" strokeWidth="4" strokeLinecap="round" opacity=".32">
          {[8, 15, 23, 12, 27, 38, 21, 33, 47, 26, 13, 31, 40, 20, 10, 23, 13, 7].map((height, index) => (
            <path key={index} d={`M${58 + index * 12} ${65 - height / 2}v${height}`} />
          ))}
        </g>
        <g fill="#19123D" textAnchor="middle" fontWeight="800" className="font-heading">
          <text x="160" y="111" fontSize="20" letterSpacing="4">PODCAST DE</text>
          <text x="160" y="146" fontSize="33" letterSpacing="-.8">CYBEERTALKS</text>
        </g>
        <circle cx="160" cy="258" r="88" fill="#FFF2AE" opacity=".25" />
        <path d="M18 320v-27a44 44 0 0 1 88 0v27zM214 320v-27a44 44 0 0 1 88 0v27z" fill="#311C51" />
        <circle cx="62" cy="239" r="24" fill="#311C51" />
        <circle cx="258" cy="239" r="24" fill="#311C51" />
        <path d="M105 320v-42a55 55 0 0 1 110 0v42z" fill="#19123D" />
        <circle cx="160" cy="211" r="29" fill="#19123D" />
        <path d="M32 237v-4a30 30 0 0 1 60 0v4m32-25v-7a36 36 0 0 1 72 0v7m32 25v-4a30 30 0 0 1 60 0v4" fill="none" stroke="#FFE297" strokeWidth="3" strokeLinecap="round" />
      </svg>
    </div>
  );
}
