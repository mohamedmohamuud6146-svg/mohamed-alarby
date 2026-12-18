import type { ClubKit, HairStyle, PlayerCard, Rarity } from '../data/clubData';

function renderHair(style: HairStyle, color: string) {
  switch (style) {
    case 'blonde':
      return (
        <g>
          <path
            d="M25 32C24 14 38 10 50 11C62 11 72 16 74 32C70 24 62 20 52 21C40 22 33 20 25 32Z"
            fill={color}
          />
          <path
            d="M28 24C34 15 56 12 68 20C60 19 44 21 31 28Z"
            fill="#FFF6B3"
            opacity="0.35"
          />
        </g>
      );
    case 'curly':
      return (
        <g fill={color}>
          <circle cx="32" cy="22" r="9" />
          <circle cx="43" cy="17" r="10" />
          <circle cx="56" cy="17" r="10" />
          <circle cx="67" cy="22" r="9" />
          <circle cx="28" cy="30" r="7" />
          <circle cx="71" cy="30" r="7" />
        </g>
      );
    case 'afro':
      return (
        <g fill={color}>
          <ellipse cx="50" cy="22" rx="26" ry="15" />
          <circle cx="27" cy="27" r="9" />
          <circle cx="73" cy="27" r="9" />
        </g>
      );
    case 'spiky':
      return (
        <path
          d="M24 33L27 19L35 23L42 11L50 20L59 10L64 21L74 17L76 34C69 25 60 22 50 22C39 22 31 25 24 33Z"
          fill={color}
        />
      );
    case 'slick':
      return (
        <g>
          <path d="M25 31C26 16 37 11 50 11C64 11 74 17 75 32C68 22 35 21 25 31Z" fill={color} />
          <path d="M33 17C44 13 58 14 66 19" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.22" />
        </g>
      );
    case 'fade':
    default:
      return (
        <g>
          <path d="M26 30C27 17 37 12 50 12C63 12 73 17 74 30C68 22 61 20 50 20C39 20 32 22 26 30Z" fill={color} />
          <path d="M26 30L28 40L32 37L31 29Z" fill={color} opacity="0.85" />
          <path d="M74 30L72 40L68 37L69 29Z" fill={color} opacity="0.85" />
        </g>
      );
  }
}

export function NationFlag({ code, className = 'w-6 h-4' }: { code: string; className?: string }) {
  const palettes: Record<string, [string, string, string]> = {
    EG: ['#CE1126', '#FFFFFF', '#111111'],
    FR: ['#0055A4', '#FFFFFF', '#EF4135'],
    GB: ['#012169', '#FFFFFF', '#C8102E'],
    BR: ['#009C3B', '#FFDF00', '#002776'],
    BE: ['#111111', '#FAE042', '#ED2939'],
    MA: ['#C1272D', '#006233', '#C1272D'],
    NL: ['#AE1C28', '#FFFFFF', '#21468B'],
    NO: ['#BA0C2F', '#FFFFFF', '#00205B'],
    ES: ['#AA151B', '#F1BF00', '#AA151B'],
    DZ: ['#006233', '#FFFFFF', '#D21034'],
    SA: ['#006C35', '#FFFFFF', '#006C35'],
    PT: ['#046A38', '#DA291C', '#FFE900'],
  };
  const [c1, c2, c3] = palettes[code] ?? ['#1D4ED8', '#FFFFFF', '#DC2626'];
  const isVertical = code === 'FR' || code === 'BE';

  return (
    <svg viewBox="0 0 24 16" className={`rounded-[3px] border border-white/60 shadow-sm ${className}`} aria-hidden="true">
      {isVertical ? (
        <>
          <rect x="0" y="0" width="8" height="16" fill={c1} />
          <rect x="8" y="0" width="8" height="16" fill={c2} />
          <rect x="16" y="0" width="8" height="16" fill={c3} />
        </>
      ) : (
        <>
          <rect x="0" y="0" width="24" height="5.5" fill={c1} />
          <rect x="0" y="5.5" width="24" height="5" fill={c2} />
          <rect x="0" y="10.5" width="24" height="5.5" fill={c3} />
        </>
      )}
    </svg>
  );
}

export function ChibiPortrait({
  player,
  kitPrimary = '#155EEF',
  className = 'w-full h-full',
}: {
  player: Pick<PlayerCard, 'skinTone' | 'hairStyle' | 'hairColor' | 'beard' | 'position'>;
  kitPrimary?: string;
  className?: string;
}) {
  const shirtColor = player.position === 'GK' ? '#10B981' : kitPrimary;

  return (
    <svg viewBox="0 0 100 108" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="faceGlow" cx="45%" cy="38%" r="60%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.16" />
        </radialGradient>
      </defs>

      {/* Shoulders & Jersey */}
      <path
        d="M14 108C14 84 28 74 50 74C72 74 86 84 86 108Z"
        fill={shirtColor}
        stroke="#07193F"
        strokeWidth="3.2"
      />
      {/* Jersey collar */}
      <path d="M36 76C42 84 58 84 64 76" fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M25 84L30 108M75 84L70 108" stroke="#FFFFFF" strokeWidth="2.4" opacity="0.45" />

      {/* Neck */}
      <rect x="40" y="62" width="20" height="18" rx="6" fill={player.skinTone} stroke="#07193F" strokeWidth="2.5" />
      <rect x="40" y="62" width="20" height="7" fill="#000000" opacity="0.14" />

      {/* Ears */}
      <circle cx="24" cy="46" r="6.5" fill={player.skinTone} stroke="#07193F" strokeWidth="2.4" />
      <circle cx="76" cy="46" r="6.5" fill={player.skinTone} stroke="#07193F" strokeWidth="2.4" />

      {/* Head */}
      <rect
        x="26"
        y="18"
        width="48"
        height="50"
        rx="22"
        fill={player.skinTone}
        stroke="#07193F"
        strokeWidth="3"
      />
      <rect x="26" y="18" width="48" height="50" rx="22" fill="url(#faceGlow)" />

      {/* Optional Beard */}
      {player.beard && (
        <path
          d="M29 50C31 64 40 67 50 67C60 67 69 64 71 50C67 58 60 60 50 60C40 60 33 58 29 50Z"
          fill={player.hairColor}
          opacity="0.88"
        />
      )}

      {/* Hair */}
      {renderHair(player.hairStyle, player.hairColor)}

      {/* Eyebrows */}
      <path d="M35 39Q41 35 46 39" fill="none" stroke={player.hairColor} strokeWidth="3.4" strokeLinecap="round" />
      <path d="M54 39Q59 35 65 39" fill="none" stroke={player.hairColor} strokeWidth="3.4" strokeLinecap="round" />

      {/* Expressive glossy eyes */}
      <ellipse cx="40.5" cy="45.5" rx="4.5" ry="5" fill="#18120F" />
      <circle cx="42" cy="43.8" r="1.7" fill="#FFFFFF" />
      <ellipse cx="59.5" cy="45.5" rx="4.5" ry="5" fill="#18120F" />
      <circle cx="61" cy="43.8" r="1.7" fill="#FFFFFF" />

      {/* Cheek blush */}
      <ellipse cx="34" cy="52" rx="4" ry="2.2" fill="#F87171" opacity="0.28" />
      <ellipse cx="66" cy="52" rx="4" ry="2.2" fill="#F87171" opacity="0.28" />

      {/* Nose & Smile */}
      <path d="M48.5 51Q50 53.5 51.5 51" fill="none" stroke="#6B3E26" strokeWidth="1.8" strokeLinecap="round" opacity="0.6" />
      <path d="M43 57.5Q50 62 57 57.5" fill="none" stroke="#5B2C1B" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function ChibiFullBody({
  player,
  kit,
  className = 'w-16 h-24',
}: {
  player: PlayerCard;
  kit: ClubKit;
  className?: string;
}) {
  const isGk = player.position === 'GK';
  const jersey = isGk ? '#10B981' : kit.primary;
  const shorts = isGk ? '#047857' : kit.shorts;

  return (
    <svg viewBox="0 0 90 138" className={className} aria-hidden="true">
      {/* Ground contact shadow */}
      <ellipse cx="45" cy="129" rx="22" ry="6" fill="#03140A" opacity="0.45" />

      {/* Legs & Socks */}
      <rect x="29" y="96" width="11" height="24" rx="5" fill={player.skinTone} stroke="#07193F" strokeWidth="2.4" />
      <rect x="50" y="96" width="11" height="24" rx="5" fill={player.skinTone} stroke="#07193F" strokeWidth="2.4" />
      <rect x="29" y="106" width="11" height="12" rx="3" fill={jersey} stroke="#07193F" strokeWidth="2" />
      <rect x="50" y="106" width="11" height="12" rx="3" fill={jersey} stroke="#07193F" strokeWidth="2" />

      {/* Cleats */}
      <path d="M25 121C25 117 42 117 42 123L40 128H24Z" fill="#0F172A" stroke="#07193F" strokeWidth="2" />
      <path d="M48 123C48 117 65 117 65 121L66 128H50Z" fill="#0F172A" stroke="#07193F" strokeWidth="2" />

      {/* Shorts */}
      <rect x="25" y="84" width="40" height="17" rx="5" fill={shorts} stroke="#07193F" strokeWidth="2.6" />
      <line x1="45" y1="86" x2="45" y2="101" stroke="#07193F" strokeWidth="2" opacity="0.45" />

      {/* Arms */}
      <rect x="14" y="59" width="12" height="26" rx="6" transform="rotate(14 14 59)" fill={player.skinTone} stroke="#07193F" strokeWidth="2.4" />
      <rect x="64" y="61" width="12" height="26" rx="6" transform="rotate(-14 64 61)" fill={player.skinTone} stroke="#07193F" strokeWidth="2.4" />
      {/* Keeper Gloves */}
      {isGk && (
        <>
          <circle cx="13" cy="83" r="6" fill="#FDE047" stroke="#07193F" strokeWidth="2.2" />
          <circle cx="77" cy="83" r="6" fill="#FDE047" stroke="#07193F" strokeWidth="2.2" />
        </>
      )}

      {/* Jersey torso */}
      <rect x="24" y="56" width="42" height="32" rx="10" fill={jersey} stroke="#07193F" strokeWidth="2.8" />
      {/* Sleeves */}
      <rect x="17" y="58" width="12" height="12" rx="5" transform="rotate(14 17 58)" fill={jersey} stroke="#07193F" strokeWidth="2.2" />
      <rect x="61" y="60" width="12" height="12" rx="5" transform="rotate(-14 61 60)" fill={jersey} stroke="#07193F" strokeWidth="2.2" />

      {/* Jersey Number */}
      <text
        x="45"
        y="79"
        textAnchor="middle"
        fontFamily="Changa, sans-serif"
        fontWeight="800"
        fontSize="18"
        fill={kit.secondary === '#1E293B' && !isGk ? '#0F172A' : '#FFFFFF'}
      >
        {player.number}
      </text>

      {/* Big expressive chibi head */}
      <g transform="translate(8, 2) scale(0.74)">
        <circle cx="24" cy="46" r="6" fill={player.skinTone} stroke="#07193F" strokeWidth="2.6" />
        <circle cx="76" cy="46" r="6" fill={player.skinTone} stroke="#07193F" strokeWidth="2.6" />
        <rect x="26" y="18" width="48" height="50" rx="22" fill={player.skinTone} stroke="#07193F" strokeWidth="3.2" />
        {player.beard && (
          <path
            d="M29 50C31 64 40 67 50 67C60 67 69 64 71 50C67 58 60 60 50 60C40 60 33 58 29 50Z"
            fill={player.hairColor}
            opacity="0.88"
          />
        )}
        {renderHair(player.hairStyle, player.hairColor)}
        <path d="M35 39Q41 35 46 39" fill="none" stroke={player.hairColor} strokeWidth="3.4" strokeLinecap="round" />
        <path d="M54 39Q59 35 65 39" fill="none" stroke={player.hairColor} strokeWidth="3.4" strokeLinecap="round" />
        <ellipse cx="40.5" cy="45.5" rx="4.5" ry="5" fill="#18120F" />
        <circle cx="42" cy="43.8" r="1.7" fill="#FFFFFF" />
        <ellipse cx="59.5" cy="45.5" rx="4.5" ry="5" fill="#18120F" />
        <circle cx="61" cy="43.8" r="1.7" fill="#FFFFFF" />
        <path d="M44 58Q50 62 56 58" fill="none" stroke="#5B2C1B" strokeWidth="2.6" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export function ClubCrestBadge({
  primary = '#155EEF',
  className = 'w-20 h-20',
}: {
  primary?: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 96 108" className={className} aria-hidden="true">
      {/* Golden Crown */}
      <path
        d="M28 24L24 8L38 17L48 4L58 17L72 8L68 24Z"
        fill="#FFD017"
        stroke="#07193F"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      {/* Shield Frame */}
      <path
        d="M48 22L82 32V62C82 82 65 95 48 102C31 95 14 82 14 62V32L48 22Z"
        fill="#FFD017"
        stroke="#07193F"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path
        d="M48 28L75 36V61C75 77 61 88 48 94C35 88 21 77 21 61V36L48 28Z"
        fill={primary}
        stroke="#FFFFFF"
        strokeWidth="2.5"
      />
      {/* Vertical stripes */}
      <rect x="33" y="34" width="7" height="50" fill="#FFFFFF" opacity="0.24" />
      <rect x="56" y="34" width="7" height="50" fill="#FFFFFF" opacity="0.24" />
      {/* Soccer Ball center */}
      <circle cx="48" cy="59" r="18" fill="#FFFFFF" stroke="#07193F" strokeWidth="3" />
      <polygon points="48,50 56,55 53,64 43,64 40,55" fill="#07193F" />
      <path d="M48 50V41M56 55L65 52M53 64L59 73M43 64L37 73M40 55L31 52" stroke="#07193F" strokeWidth="2.2" />
    </svg>
  );
}

export function PackArtSvg({ rarity, className = 'w-28 h-28' }: { rarity: Rarity; className?: string }) {
  const starColor = rarity === 'legend' ? '#FFD017' : rarity === 'gold' ? '#FFF7B8' : rarity === 'elite' ? '#F5D0FE' : '#BAE6FD';
  const silhouette = rarity === 'legend' ? '#D97706' : rarity === 'gold' ? '#92400E' : rarity === 'elite' ? '#581C87' : '#082F49';

  return (
    <svg viewBox="0 0 120 96" className={className} aria-hidden="true">
      {/* Radial burst */}
      <circle cx="60" cy="46" r="38" fill={starColor} opacity="0.2" />
      {/* Side silhouettes */}
      <circle cx="34" cy="44" r="11" fill={silhouette} opacity="0.82" />
      <path d="M16 78C16 62 24 56 34 56C44 56 52 62 52 78Z" fill={silhouette} opacity="0.82" />
      <circle cx="86" cy="44" r="11" fill={silhouette} opacity="0.82" />
      <path d="M68 78C68 62 76 56 86 56C96 56 104 62 104 78Z" fill={silhouette} opacity="0.82" />
      {/* Center hero silhouette */}
      <circle cx="60" cy="34" r="14" fill={silhouette} stroke={starColor} strokeWidth="2" />
      <path d="M36 80C36 60 46 50 60 50C74 50 84 60 84 80Z" fill={silhouette} stroke={starColor} strokeWidth="2" />
      {/* Legend Star Crown */}
      {rarity === 'legend' && (
        <polygon
          points="60,8 65,20 78,20 68,28 72,40 60,33 48,40 52,28 42,20 55,20"
          fill="#FFD017"
          stroke="#422006"
          strokeWidth="2"
        />
      )}
    </svg>
  );
}

export function CoinBadgeIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <circle cx="16" cy="16" r="14" fill="#FFD017" stroke="#854D0E" strokeWidth="2.4" />
      <circle cx="16" cy="16" r="9.5" fill="#FDE047" stroke="#B45309" strokeWidth="1.5" />
      <text x="16" y="21" textAnchor="middle" fontFamily="Changa, sans-serif" fontWeight="800" fontSize="14" fill="#92400E">
        S
      </text>
    </svg>
  );
}

export function DiamondIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <polygon points="8,7 24,7 30,14 16,28 2,14" fill="#22D3EE" stroke="#083344" strokeWidth="2.2" strokeLinejoin="round" />
      <polygon points="8,7 24,7 19,14 13,14" fill="#A5F3FC" />
      <polygon points="13,14 19,14 16,28" fill="#06B6D4" />
    </svg>
  );
}

export function SoccerBallEmblem({
  primary = '#FFFFFF',
  secondary = '#1E293B',
  ring = '#07193F',
  className = 'w-10 h-10',
}: {
  primary?: string;
  secondary?: string;
  ring?: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
      <circle cx="40" cy="40" r="35" fill={primary} stroke={ring} strokeWidth="5" />
      <ellipse cx="30" cy="24" rx="13" ry="7" fill="#FFFFFF" opacity="0.38" />
      <polygon points="40,26 53,35 48,50 32,50 27,35" fill={secondary} stroke={ring} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M40 26V8M53 35L70 28M48 50L59 67M32 50L21 67M27 35L10 28" stroke={ring} strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}
