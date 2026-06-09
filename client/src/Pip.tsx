import React from 'react'

export type Mood = 'idle' | 'happy' | 'talk' | 'think' | 'wow'

type Props = {
  mood?: Mood
  size?: number
  onPoke?: () => void
}

/**
 * Pip — a lovable glowing star creature. Pure SVG + CSS so it's crisp at any
 * size and needs no image assets. Moods change the eyes/mouth & wobble.
 */
export default function Pip({ mood = 'idle', size = 200, onPoke }: Props) {
  const happy = mood === 'happy' || mood === 'wow'
  const wobble =
    mood === 'happy' ? 'pipJump 0.6s ease infinite'
    : mood === 'wow' ? 'pipSpin 1.2s ease'
    : mood === 'talk' ? 'pipNod 0.5s ease-in-out infinite'
    : 'pipBob 3s ease-in-out infinite'

  return (
    <div
      onClick={onPoke}
      style={{
        width: size,
        height: size,
        cursor: onPoke ? 'pointer' : 'default',
        animation: wobble,
        filter: 'drop-shadow(0 12px 18px rgba(0,0,0,0.25))',
        position: 'relative',
      }}
    >
      <style>{`
        @keyframes pipBob { 0%,100%{ transform: translateY(0) rotate(-2deg);} 50%{ transform: translateY(-12px) rotate(2deg);} }
        @keyframes pipJump { 0%,100%{ transform: translateY(0) scale(1);} 40%{ transform: translateY(-26px) scale(1.06);} 60%{ transform: translateY(-26px) scale(0.96);} }
        @keyframes pipNod { 0%,100%{ transform: rotate(-3deg);} 50%{ transform: rotate(3deg);} }
        @keyframes pipSpin { 0%{ transform: rotate(0) scale(1);} 50%{ transform: rotate(360deg) scale(1.2);} 100%{ transform: rotate(720deg) scale(1);} }
        @keyframes pipGlow { 0%,100%{ opacity:0.5; transform: scale(1);} 50%{ opacity:0.9; transform: scale(1.15);} }
        @keyframes blink { 0%,92%,100%{ transform: scaleY(1);} 96%{ transform: scaleY(0.1);} }
        @keyframes mouthTalk { 0%,100%{ transform: scaleY(0.5);} 50%{ transform: scaleY(1.3);} }
      `}</style>

      <svg viewBox="0 0 200 200" width={size} height={size}>
        <defs>
          <radialGradient id="pipBody" cx="40%" cy="35%" r="75%">
            <stop offset="0%" stopColor="#fff6cf" />
            <stop offset="55%" stopColor="#ffe27a" />
            <stop offset="100%" stopColor="#ffb84a" />
          </radialGradient>
          <radialGradient id="pipHalo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(255,240,160,0.9)" />
            <stop offset="100%" stopColor="rgba(255,240,160,0)" />
          </radialGradient>
        </defs>

        {/* glowing halo */}
        <circle cx="100" cy="100" r="92" fill="url(#pipHalo)" style={{ animation: 'pipGlow 2.4s ease-in-out infinite', transformOrigin: '100px 100px' }} />

        {/* star body */}
        <path
          d="M100 18
             L122 74 L182 78 L136 116 L150 176
             L100 144 L50 176 L64 116 L18 78 L78 74 Z"
          fill="url(#pipBody)"
          stroke="#ff9a3a"
          strokeWidth="4"
          strokeLinejoin="round"
        />

        {/* cheeks */}
        <ellipse cx="74" cy="110" rx="11" ry="8" fill="#ff8fb3" opacity="0.7" />
        <ellipse cx="126" cy="110" rx="11" ry="8" fill="#ff8fb3" opacity="0.7" />

        {/* eyes */}
        <g style={{ transformOrigin: '85px 95px', animation: 'blink 4s infinite' }}>
          <ellipse cx="85" cy="95" rx="9" ry="12" fill="#3a2a10" />
          <circle cx="88" cy="90" r="3" fill="#fff" />
        </g>
        <g style={{ transformOrigin: '115px 95px', animation: 'blink 4s infinite' }}>
          <ellipse cx="115" cy="95" rx="9" ry="12" fill="#3a2a10" />
          <circle cx="118" cy="90" r="3" fill="#fff" />
        </g>

        {/* mouth */}
        {happy ? (
          <path d="M82 118 Q100 142 118 118 Q100 130 82 118 Z" fill="#7a2f3a" />
        ) : mood === 'talk' ? (
          <ellipse cx="100" cy="122" rx="11" ry="9" fill="#7a2f3a" style={{ transformOrigin: '100px 122px', animation: 'mouthTalk 0.28s ease-in-out infinite' }} />
        ) : mood === 'think' ? (
          <circle cx="108" cy="124" r="6" fill="#7a2f3a" />
        ) : (
          <path d="M84 120 Q100 134 116 120" stroke="#7a2f3a" strokeWidth="5" fill="none" strokeLinecap="round" />
        )}

        {/* little sparkles when happy */}
        {happy && (
          <>
            <text x="30" y="50" fontSize="22" style={{ animation: 'pipGlow 1s infinite' }}>✨</text>
            <text x="150" y="60" fontSize="20" style={{ animation: 'pipGlow 1.3s infinite' }}>⭐</text>
            <text x="150" y="150" fontSize="18" style={{ animation: 'pipGlow 0.9s infinite' }}>✨</text>
          </>
        )}
      </svg>
    </div>
  )
}
