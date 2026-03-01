import type { ElementType } from '@/types'

interface Props {
  type: ElementType
  size?: number
}

export function SymbolIcon({ type, size = 40 }: Props) {
  const base = { viewBox: '0 0 40 40', width: size, height: size, fill: 'none' } as const

  switch (type) {

    // ── ОПАСНОСТИ ────────────────────────────────────────────────────────────

    case 'rock_above': // Камень надводный — заполненный камень над волной
      return (
        <svg {...base}>
          <path d="M10 23 L14 13 L20 10 L27 14 L31 23 Z" fill="#4b5563" />
          <path d="M4 29 Q10 25 16 29 Q22 33 28 29 Q34 25 36 29"
            stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )

    case 'rock_below': // Камень подводный — пунктирный контур под волной
      return (
        <svg {...base}>
          <path d="M4 13 Q10 9 16 13 Q22 17 28 13 Q34 9 36 13"
            stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" />
          <path d="M10 26 L14 19 L20 16 L27 20 L31 26 Z"
            stroke="#4b5563" strokeWidth="2" strokeDasharray="3 2" strokeLinejoin="round" />
        </svg>
      )

    case 'hole': // Бочка / Котёл — циркуляционная стрелка
      return (
        <svg {...base}>
          <path d="M7 24 Q7 7 22 7 Q35 7 35 19"
            stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M35 19 L35 11 M35 19 L27 17"
            stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M4 32 Q10 28 16 32 Q22 36 28 32 Q34 28 36 32"
            stroke="#3b82f6" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      )

    case 'wave': // Вал — стоячая волна S-образная
      return (
        <svg {...base}>
          <path d="M4 30 Q10 10 20 22 Q30 34 36 10"
            stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M3 36 Q9 32 15 36 Q21 40 27 36"
            stroke="#3b82f6" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      )

    case 'drop': // Слив — горизонтальный уступ, вода падает вниз
      return (
        <svg {...base}>
          <line x1="6" y1="13" x2="34" y2="13"
            stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="20" y1="15" x2="20" y2="28"
            stroke="#3b82f6" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M13 23 L20 30 L27 23"
            stroke="#3b82f6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )

    case 'pillar': // Прижим — стрелки к вертикальной стене
      return (
        <svg {...base}>
          <line x1="34" y1="4" x2="34" y2="36"
            stroke="#374151" strokeWidth="4" strokeLinecap="round" />
          <path d="M6 13 L28 13 M22 9 L28 13 L22 17"
            stroke="#1e293b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M6 24 L28 24 M22 20 L28 24 L22 28"
            stroke="#1e293b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )

    case 'logjam': // Завал — три скрещённых бревна
      return (
        <svg {...base}>
          <line x1="4" y1="28" x2="36" y2="14"
            stroke="#92400e" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="4" y1="14" x2="36" y2="28"
            stroke="#92400e" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="4" y1="21" x2="36" y2="21"
            stroke="#92400e" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      )

    case 'riffle': // Шивера — хаотичные камни в воде
      return (
        <svg {...base}>
          <path d="M4 14 Q8 10 12 14 Q16 18 20 14 Q24 10 28 14 Q32 18 36 14"
            stroke="#3b82f6" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="10" cy="23" r="3" fill="#6b7280" />
          <circle cx="18" cy="20" r="3" fill="#6b7280" />
          <circle cx="27" cy="23" r="3" fill="#6b7280" />
          <circle cx="14" cy="29" r="2" fill="#9ca3af" />
          <circle cx="22" cy="30" r="2" fill="#9ca3af" />
          <circle cx="32" cy="27" r="2" fill="#9ca3af" />
        </svg>
      )

    case 'shoal': // Мель — вода и дно близко друг к другу
      return (
        <svg {...base}>
          <path d="M4 11 Q12 7 20 11 Q28 15 36 11"
            stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" />
          <path d="M4 21 Q12 17 20 21 Q28 25 36 21"
            stroke="#d97706" strokeWidth="2" strokeLinecap="round" />
          <path d="M6 29 L12 29 M17 29 L23 29 M28 29 L34 29"
            stroke="#d97706" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )

    // ── ТАКТИКА ──────────────────────────────────────────────────────────────

    case 'eddy': // Улово — обратная круговая стрелка
      return (
        <svg {...base}>
          <path d="M30 25 Q36 12 20 8 Q7 8 7 22 Q7 34 20 34"
            stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M20 34 L13 29 M20 34 L15 39"
            stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      )

    case 'scout_point': // Точка осмотра — глаз
      return (
        <svg {...base}>
          <path d="M4 20 Q20 6 36 20 Q20 34 4 20 Z"
            stroke="#1e293b" strokeWidth="2" />
          <circle cx="20" cy="20" r="6" fill="#1e293b" />
          <circle cx="22" cy="18" r="2.5" fill="white" />
        </svg>
      )

    case 'safety_shore': // Страховка береговая — человек с морковкой
      return (
        <svg {...base}>
          <circle cx="13" cy="8" r="4" fill="#1e293b" />
          <line x1="13" y1="12" x2="13" y2="24"
            stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="7" y1="16" x2="24" y2="18"
            stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="13" y1="24" x2="9" y2="33"
            stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="13" y1="24" x2="17" y2="33"
            stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M24 18 Q32 20 34 29"
            stroke="#dc2626" strokeWidth="2" strokeDasharray="3 2" strokeLinecap="round" />
          <circle cx="34" cy="31" r="3.5" fill="#dc2626" />
        </svg>
      )

    case 'safety_boat': // Страховка судно — лодка с верёвкой по течению
      return (
        <svg {...base}>
          <path d="M4 22 Q8 15 15 17 Q22 19 15 26 Q8 28 4 24 Z"
            fill="#1e293b" />
          <path d="M15 22 Q24 17 34 24"
            stroke="#dc2626" strokeWidth="2" strokeDasharray="3 2" strokeLinecap="round" />
          <path d="M28 28 L34 24 L31 30"
            stroke="#3b82f6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )

    case 'start_eddy': // Стартовая чалка — зелёный флаг на шесте
      return (
        <svg {...base}>
          <line x1="12" y1="6" x2="12" y2="36"
            stroke="#374151" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M12 8 L32 14 L12 22 Z" fill="#16a34a" />
          <path d="M4 34 Q10 30 16 34 Q22 38 28 34"
            stroke="#3b82f6" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      )

    case 'finish_eddy': // Финишная чалка — клетчатый флаг на шесте
      return (
        <svg {...base}>
          <line x1="12" y1="6" x2="12" y2="36"
            stroke="#374151" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="12" y="8"  width="9" height="7" fill="#1e293b" />
          <rect x="21" y="8"  width="9" height="7" fill="white" stroke="#94a3b8" strokeWidth="0.5" />
          <rect x="12" y="15" width="9" height="7" fill="white" stroke="#94a3b8" strokeWidth="0.5" />
          <rect x="21" y="15" width="9" height="7" fill="#1e293b" />
          <path d="M4 34 Q10 30 16 34 Q22 38 28 34"
            stroke="#3b82f6" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      )

    default: {
      const exhaustiveCheck: never = type
      throw new Error(`No icon for symbol type: ${exhaustiveCheck}`)
    }
  }
}
