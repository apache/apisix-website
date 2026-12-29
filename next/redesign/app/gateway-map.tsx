import { Braces, Blocks, Sparkles, Network } from 'lucide-react';

/** A lightweight isometric diagram. Only the small request markers move. */
export function GatewayMap() {
  return (
    <svg className="gateway-map" viewBox="0 0 500 306" fill="none" aria-hidden="true">
      <defs>
        <pattern id="lattice" width="80" height="44" patternUnits="userSpaceOnUse">
          <path
            d="M0 22 40 0 80 22 40 44Z"
            stroke="currentColor"
            strokeOpacity=".18"
            strokeWidth=".8"
          />
          <circle cx="40" cy="44" r="2" fill="currentColor" opacity=".5" />
        </pattern>
        <radialGradient id="fade">
          <stop offset=".34" stopColor="white" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </radialGradient>
        <mask id="bounds">
          <ellipse cx="250" cy="153" rx="265" ry="154" fill="url(#fade)" />
        </mask>
        <linearGradient id="face" x2=".85" y2=".8">
          <stop stopColor="var(--chip-highlight)" />
          <stop offset="1" stopColor="var(--chip-surface)" />
        </linearGradient>
        <linearGradient id="sides">
          <stop stopColor="var(--chip-edge)" />
          <stop offset=".49" stopColor="var(--chip-highlight)" />
          <stop offset=".55" stopColor="var(--chip-edge)" />
          <stop offset="1" stopColor="var(--chip-border)" />
        </linearGradient>
        <linearGradient id="signal">
          <stop stopColor="#ed2c25" />
          <stop offset=".49" stopColor="#ff8d75" />
          <stop offset=".52" stopColor="#ff4435" />
          <stop offset="1" stopColor="#bc170f" />
        </linearGradient>
        <path
          id="slab"
          d="M-96 -7 -12 -52 Q0 -59 12 -52 L96 -7 Q109 0 96 7 L12 52 Q0 59 -12 52 L-96 7 Q-109 0 -96 -7Z"
        />
        <path
          id="edge"
          d="M-102 0V12 Q-102 16 -96 19 L-12 64 Q0 71 12 64 L96 19 Q102 16 102 12V0Z"
        />
        <g id="plate" stroke="var(--chip-border)" strokeWidth="1.15">
          <use href="#edge" fill="url(#sides)" />
          <use href="#slab" fill="url(#face)" />
        </g>
      </defs>
      <rect width="500" height="306" fill="url(#lattice)" mask="url(#bounds)" color="var(--wire)" />
      <g strokeWidth="1.6" strokeLinejoin="round">
        {[
          'M76 104l85 46 75 0',
          'M314 149l49-26-28-15 58-32',
          'M272 161l133 72',
          'M224 171l-121 65',
        ].map((d, i) => (
          <g key={d}>
            <path d={d} stroke="var(--wire)" />
            <path
              d={d}
              stroke={i === 1 || i === 3 ? '#fa5846' : '#6d90c3'}
              strokeDasharray="4 6"
              className="request-path"
            />
          </g>
        ))}
      </g>
      {[
        [76, 94, Braces, '#4676d6'],
        [393, 66, Sparkles, '#9257d9'],
        [405, 223, Network, '#3876de'],
        [103, 226, Blocks, '#e14b3e'],
      ].map(([x, y, Symbol, c], i) => {
        const Icon = Symbol as typeof Braces;
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <use href="#slab" fill="var(--chip-shadow)" transform="translate(0 16) scale(.47)" />
            <use href="#plate" transform="scale(.47)" />
            <g transform="matrix(1 0 0 .83 -14 -12)" color={String(c)}>
              <Icon size={29} strokeWidth={2.4} />
            </g>
          </g>
        );
      })}
      <g transform="translate(245 112)">
        <use href="#slab" y="73" fill="var(--chip-shadow)" style={{ filter: 'blur(7px)' }} />
        <use href="#plate" y="49" />
        <use href="#edge" y="28" fill="url(#signal)" stroke="#ce3524" />
        <use href="#slab" y="28" fill="#ff8874" stroke="#ff5946" />
        <use href="#plate" y="7" />
        <use
          href="#slab"
          y="7"
          transform="translate(0 1) scale(.87)"
          fill="none"
          stroke="var(--chip-edge)"
          strokeWidth="1.5"
        />
        <g transform="matrix(1 0 0 .8 0 4)">
          <image x="-37" y="-33" width="74" height="62" href="/assets/apisix.svg" />
        </g>
        <path
          d="M-67 43l21 11M-67 85l21 11"
          stroke="var(--wire)"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M31 86l6-3m4-2 6-3m4-2 6-3"
          stroke="#ea4837"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
