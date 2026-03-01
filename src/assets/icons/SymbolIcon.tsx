import type { ElementType } from '@/types'

interface Props {
  type: ElementType
  size?: number
}

// Базовый цвет — тёмный графит, как карандаш
const INK = '#2c2416'
const WATER = '#4a7fb5'
const RED = '#c0392b'

export function SymbolIcon({ type, size = 40 }: Props) {
  const base = { viewBox: '0 0 40 40', width: size, height: size, fill: 'none' } as const

  switch (type) {

    // ── ОПАСНОСТИ ────────────────────────────────────────────────────────────

    case 'rock_above': // Камень надводный — заполненный камень над волной
      return (
        <svg {...base}>
          <path d="M11 23 L15 13 L20 10 L26 14 L30 23 Z" fill={INK} />
          <path d="M4 29 Q10 25 16 29 Q22 33 28 29 Q34 25 36 29"
            stroke={WATER} strokeWidth="2" strokeLinecap="round" />
        </svg>
      )

    case 'rock_below': // Камень подводный — пунктирный контур под волной
      return (
        <svg {...base}>
          <path d="M4 13 Q10 9 16 13 Q22 17 28 13 Q34 9 36 13"
            stroke={WATER} strokeWidth="2" strokeLinecap="round" />
          <path d="M11 27 L15 19 L20 16 L26 20 L30 27 Z"
            stroke={INK} strokeWidth="2" strokeDasharray="3 2" strokeLinejoin="round" />
        </svg>
      )

    case 'hole': // Бочка / Котёл — водоворот (две концентрические дуги + стрелка)
      return (
        <svg {...base}>
          {/* Большая дуга с стрелкой вращения */}
          <path d="M20 5 A15 15 0 1 1 5 20"
            stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M5 20 L2 14 M5 20 L11 17"
            stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
          {/* Малая внутренняя дуга */}
          <path d="M20 12 A8 8 0 1 1 12 20"
            stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
          {/* Центр воронки */}
          <circle cx="20" cy="20" r="2.5" fill={INK} />
        </svg>
      )

    case 'wave': // Вал — стоячая волна (горб с завитком)
      return (
        <svg {...base}>
          {/* Горб стоячей волны */}
          <path d="M4 28 Q8 28 13 18 Q17 8 21 8 Q25 8 29 18 Q33 28 37 28"
            stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
          {/* Завиток на гребне */}
          <path d="M21 8 Q27 4 28 10 Q28 16 21 16"
            stroke={INK} strokeWidth="2" strokeLinecap="round" />
        </svg>
      )

    case 'drop': // Слив — широкая сужающаяся стрелка вниз
      return (
        <svg {...base}>
          <path d="M6 7 L34 7 L26 26 L22 34 L18 26 Z"
            stroke={INK} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        </svg>
      )

    case 'pillar': // Прижим — полоса берега, в которую упираются стрелки
      return (
        <svg {...base}>
          {/* Стена / берег */}
          <rect x="30" y="3" width="7" height="34" rx="1" fill={INK} />
          {/* 3 стрелки, упирающиеся в стену */}
          <path d="M4 12 L28 12 M22 8 L28 12 L22 16"
            stroke={INK} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M4 20 L28 20 M22 16 L28 20 L22 24"
            stroke={INK} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M4 28 L28 28 M22 24 L28 28 L22 32"
            stroke={INK} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )

    case 'logjam': // Завал — три скрещённых бревна
      return (
        <svg {...base}>
          <line x1="4" y1="29" x2="36" y2="13" stroke="#7c4b1e" strokeWidth="4" strokeLinecap="round" />
          <line x1="4" y1="13" x2="36" y2="29" stroke="#5c3610" strokeWidth="4" strokeLinecap="round" />
          <line x1="4" y1="21" x2="36" y2="21" stroke="#7c4b1e" strokeWidth="4" strokeLinecap="round" />
        </svg>
      )

    case 'riffle': // Шивера — хаотичные камни под бурлящей поверхностью
      return (
        <svg {...base}>
          <path d="M2 13 Q6 9 10 13 Q14 17 18 13 Q22 9 26 13 Q30 17 34 13 Q37 10 38 13"
            stroke={WATER} strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="10" cy="23" r="3" fill={INK} />
          <circle cx="18" cy="20" r="3" fill={INK} />
          <circle cx="27" cy="23" r="3" fill={INK} />
          <circle cx="14" cy="30" r="2" fill="#6b5a4e" />
          <circle cx="22" cy="31" r="2" fill="#6b5a4e" />
          <circle cx="32" cy="28" r="2" fill="#6b5a4e" />
        </svg>
      )

    case 'shoal': // Мель — водная поверхность и дно близко
      return (
        <svg {...base}>
          <path d="M4 11 Q12 7 20 11 Q28 15 36 11"
            stroke={WATER} strokeWidth="2" strokeLinecap="round" />
          <path d="M4 21 Q12 17 20 21 Q28 25 36 21"
            stroke="#c8a96a" strokeWidth="2" strokeLinecap="round" />
          <path d="M6 29 L12 29 M17 29 L23 29 M28 29 L34 29"
            stroke="#c8a96a" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )

    // ── ТАКТИКА ──────────────────────────────────────────────────────────────

    case 'eddy': // Улово — буква У
      return (
        <svg {...base}>
          <path d="M8 6 L20 24 L32 6"
            stroke={INK} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="20" y1="24" x2="20" y2="36"
            stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      )

    case 'scout_point': // Точка осмотра — глаз
      return (
        <svg {...base}>
          <path d="M3 20 Q20 4 37 20 Q20 36 3 20 Z"
            stroke={INK} strokeWidth="2.5" />
          <circle cx="20" cy="20" r="6" stroke={INK} strokeWidth="2" />
          <circle cx="20" cy="20" r="3" fill={INK} />
          <circle cx="22" cy="18" r="1.5" fill="white" />
        </svg>
      )

    case 'safety_shore': // Страховка береговая — человечек с красной верёвкой
      return (
        <svg {...base}>
          {/* Голова */}
          <circle cx="12" cy="7" r="4" stroke={INK} strokeWidth="2" />
          {/* Тело */}
          <line x1="12" y1="11" x2="12" y2="23" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
          {/* Левая рука */}
          <line x1="6" y1="16" x2="12" y2="16" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
          {/* Правая рука — держит верёвку */}
          <line x1="12" y1="16" x2="22" y2="15" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
          {/* Ноги */}
          <line x1="12" y1="23" x2="8" y2="32" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="12" y1="23" x2="16" y2="32" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
          {/* Красная верёвка (морковка) */}
          <path d="M22 15 Q31 18 34 28" stroke={RED} strokeWidth="2.5" strokeLinecap="round" />
          {/* Конец верёвки / мешок */}
          <circle cx="34" cy="30" r="4" fill={RED} />
        </svg>
      )

    case 'safety_boat': // Страховка судно — человечек в каяке
      return (
        <svg {...base}>
          {/* Корпус каяка */}
          <path d="M2 24 Q12 15 20 15 Q28 15 38 24 Q28 31 20 31 Q12 31 2 24 Z"
            stroke={INK} strokeWidth="2" />
          {/* Кокпит */}
          <ellipse cx="20" cy="23" rx="5" ry="3.5"
            stroke={INK} strokeWidth="1.5" fill="white" />
          {/* Голова гребца */}
          <circle cx="20" cy="13" r="3.5" stroke={INK} strokeWidth="2" />
          {/* Тело */}
          <line x1="20" y1="17" x2="20" y2="21" stroke={INK} strokeWidth="2" strokeLinecap="round" />
          {/* Весло */}
          <line x1="5" y1="18" x2="35" y2="20" stroke={INK} strokeWidth="2" strokeLinecap="round" />
          {/* Лопасти весла */}
          <path d="M5 18 Q2 15 2 20 Q2 23 5 22" stroke={INK} strokeWidth="1.5" strokeLinecap="round" />
          <path d="M35 20 Q38 17 38 22 Q38 25 35 24" stroke={INK} strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      )

    case 'start_eddy': // Стартовая чалка — зелёный флаг
      return (
        <svg {...base}>
          <line x1="12" y1="5" x2="12" y2="36" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M12 7 L33 13 L12 22 Z" fill="#2d7a3a" stroke="#2d7a3a" strokeWidth="1" strokeLinejoin="round" />
          <path d="M4 34 Q10 30 16 34 Q22 38 28 34"
            stroke={WATER} strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      )

    case 'finish_eddy': // Финишная чалка — клетчатый флаг
      return (
        <svg {...base}>
          <line x1="12" y1="5" x2="12" y2="36" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
          <rect x="12" y="7"  width="9" height="7" fill={INK} />
          <rect x="21" y="7"  width="9" height="7" fill="white" stroke="#94a3b8" strokeWidth="0.5" />
          <rect x="12" y="14" width="9" height="7" fill="white" stroke="#94a3b8" strokeWidth="0.5" />
          <rect x="21" y="14" width="9" height="7" fill={INK} />
          <path d="M4 34 Q10 30 16 34 Q22 38 28 34"
            stroke={WATER} strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      )

    // ── ТРАССА ───────────────────────────────────────────────────────────────

    case 'buoy_1': // Буй №1 — красный круг с цифрой 1
      return (
        <svg {...base}>
          <circle cx="20" cy="20" r="16" fill={RED} />
          <text x="20" y="27" textAnchor="middle" fill="white"
            fontSize="20" fontWeight="bold" fontFamily="sans-serif">1</text>
        </svg>
      )

    case 'buoy_2': // Буй №2 — красный круг с цифрой 2
      return (
        <svg {...base}>
          <circle cx="20" cy="20" r="16" fill={RED} />
          <text x="20" y="27" textAnchor="middle" fill="white"
            fontSize="20" fontWeight="bold" fontFamily="sans-serif">2</text>
        </svg>
      )

    case 'buoy_3': // Буй №3 — красный круг с цифрой 3
      return (
        <svg {...base}>
          <circle cx="20" cy="20" r="16" fill={RED} />
          <text x="20" y="27" textAnchor="middle" fill="white"
            fontSize="20" fontWeight="bold" fontFamily="sans-serif">3</text>
        </svg>
      )

    case 'buoy_4': // Буй №4 — красный круг с цифрой 4
      return (
        <svg {...base}>
          <circle cx="20" cy="20" r="16" fill={RED} />
          <text x="20" y="27" textAnchor="middle" fill="white"
            fontSize="20" fontWeight="bold" fontFamily="sans-serif">4</text>
        </svg>
      )

    case 'gate_red': // Ворота красные — две красные точки
      return (
        <svg {...base}>
          <circle cx="9" cy="20" r="6" fill={RED} />
          <circle cx="31" cy="20" r="6" fill={RED} />
        </svg>
      )

    case 'gate_green': // Ворота зелёные — две зелёные точки
      return (
        <svg {...base}>
          <circle cx="9" cy="20" r="6" fill="#2d7a3a" />
          <circle cx="31" cy="20" r="6" fill="#2d7a3a" />
        </svg>
      )

    default: {
      const exhaustiveCheck: never = type
      throw new Error(`No icon for symbol type: ${exhaustiveCheck}`)
    }
  }
}
