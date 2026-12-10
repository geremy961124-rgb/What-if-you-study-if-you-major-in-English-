import React from 'react';
import { CharacterId, CharacterMood } from '@/types/game';

interface CreatureArtworkProps {
  character: CharacterId;
  mood?: CharacterMood;
  className?: string;
}

export const CreatureArtwork: React.FC<CreatureArtworkProps> = ({
  character,
  mood = 'normal',
  className = 'w-28 h-28',
}) => {
  const isStressed = mood === 'stressed';
  const isHappy = mood === 'happy';

  switch (character) {
    case 'shakespeare_ghost':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label="莎士比亞幽靈插畫">
          <defs>
            <linearGradient id="ghostGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F8FAFC" />
              <stop offset="100%" stopColor="#CBD5E1" />
            </linearGradient>
          </defs>
          <ellipse cx="60" cy="108" rx="30" ry="5" fill="#0F172A" opacity="0.2" />
          {/* Ghost body */}
          <path
            d="M32 54 C32 26, 88 26, 88 54 L90 96 L78 88 L68 97 L60 88 L52 97 L42 88 L30 96 Z"
            fill="url(#ghostGrad)"
            stroke="#1E293B"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Elizabethan ruff collar */}
          <path
            d="M34 68 Q40 76 47 68 Q53 76 60 68 Q67 76 73 68 Q80 76 86 68"
            fill="#FEF3C7"
            stroke="#1E293B"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {/* Quill pen */}
          <path d="M84 52 L104 28 Q106 38 96 48 Z" fill="#F59E0B" stroke="#1E293B" strokeWidth="2" />
          <line x1="82" y1="54" x2="96" y2="38" stroke="#1E293B" strokeWidth="2" />
          {/* Balding dome + side hair */}
          <path d="M31 44 Q24 50 30 56" fill="#94A3B8" stroke="#1E293B" strokeWidth="2.5" />
          <path d="M89 44 Q96 50 90 56" fill="#94A3B8" stroke="#1E293B" strokeWidth="2.5" />
          {/* Eyes */}
          <circle cx="49" cy="48" r="3.5" fill="#1E293B" />
          <circle cx="71" cy="48" r="3.5" fill="#1E293B" />
          {/* Mustache & goatee */}
          <path d="M48 58 Q60 54 72 58" fill="none" stroke="#334155" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M56 62 L60 67 L64 62" fill="#334155" />
          {/* Forehead shine */}
          <path d="M48 31 Q55 27 64 29" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'linguistics_prof':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label="英語語音學教授插畫">
          <ellipse cx="60" cy="108" rx="30" ry="5" fill="#0F172A" opacity="0.2" />
          {/* Body / Blazer */}
          <path
            d="M32 102 C32 76, 88 76, 88 102 Z"
            fill="#334155"
            stroke="#0F172A"
            strokeWidth="3"
          />
          <path d="M52 79 L60 95 L68 79 Z" fill="#F8FAFC" stroke="#0F172A" strokeWidth="2" />
          <path d="M58 84 L62 84 L61 95 L59 95 Z" fill="#DC2626" />
          {/* Head */}
          <circle cx="60" cy="52" r="26" fill="#FDE68A" stroke="#0F172A" strokeWidth="3" />
          {/* Glasses */}
          <rect x="39" y="44" width="17" height="12" rx="3" fill="#FFFFFF" fillOpacity="0.6" stroke="#0F172A" strokeWidth="2.5" />
          <rect x="64" y="44" width="17" height="12" rx="3" fill="#FFFFFF" fillOpacity="0.6" stroke="#0F172A" strokeWidth="2.5" />
          <line x1="56" y1="49" x2="64" y2="49" stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="47.5" cy="50" r="2.5" fill="#0F172A" />
          <circle cx="72.5" cy="50" r="2.5" fill="#0F172A" />
          {/* Hair */}
          <path d="M34 45 C36 22, 84 22, 86 45 C80 34, 40 34, 34 45 Z" fill="#475569" stroke="#0F172A" strokeWidth="2.5" />
          {/* IPA floating symbols */}
          <text x="16" y="34" fontSize="14" fontWeight="700" fill="#F59E0B" fontFamily="monospace">/θ/</text>
          <text x="90" y="34" fontSize="14" fontWeight="700" fill="#38BDF8" fontFamily="monospace">/ə/</text>
          {/* Mouth */}
          <path d="M52 66 Q60 63 68 66" fill="none" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'translation_ta':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label="翻譯助教插畫">
          <ellipse cx="60" cy="108" rx="30" ry="5" fill="#0F172A" opacity="0.2" />
          {/* Blob creature with headset */}
          <path
            d="M30 88 C26 42, 94 42, 90 88 C90 100, 30 100, 30 88 Z"
            fill="#A7F3D0"
            stroke="#064E3B"
            strokeWidth="3"
          />
          {/* Headset */}
          <path d="M29 58 C29 24, 91 24, 91 58" fill="none" stroke="#1E293B" strokeWidth="4" />
          <rect x="22" y="52" width="10" height="18" rx="4" fill="#F59E0B" stroke="#1E293B" strokeWidth="2.5" />
          <rect x="88" y="52" width="10" height="18" rx="4" fill="#F59E0B" stroke="#1E293B" strokeWidth="2.5" />
          <path d="M28 66 Q38 76 52 74" fill="none" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="53" cy="74" r="3" fill="#1E293B" />
          {/* Eyes */}
          <circle cx="48" cy="60" r="3.5" fill="#064E3B" />
          <circle cx="72" cy="60" r="3.5" fill="#064E3B" />
          {/* Red pen */}
          <line x1="84" y1="84" x2="104" y2="68" stroke="#DC2626" strokeWidth="4" strokeLinecap="round" />
          {/* Expression */}
          <path d="M53 69 Q60 72 67 69" fill="none" stroke="#064E3B" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'slacker_teammate':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label="神隱組員插畫">
          <ellipse cx="60" cy="108" rx="30" ry="5" fill="#0F172A" opacity="0.2" />
          {/* Slouched creature wrapped in blanket */}
          <path
            d="M28 96 C24 44, 96 44, 92 96 Z"
            fill="#CBD5E1"
            stroke="#1E293B"
            strokeWidth="3"
          />
          {/* Sunglasses / Sleepy */}
          <rect x="38" y="56" width="18" height="10" rx="2" fill="#0F172A" />
          <rect x="64" y="56" width="18" height="10" rx="2" fill="#0F172A" />
          <line x1="56" y1="60" x2="64" y2="60" stroke="#0F172A" strokeWidth="2.5" />
          {/* Phone glow */}
          <rect x="46" y="76" width="28" height="18" rx="3" fill="#38BDF8" stroke="#0F172A" strokeWidth="2.5" />
          <text x="51" y="88" fontSize="9" fontWeight="700" fill="#0F172A" fontFamily="sans-serif">已讀</text>
          {/* Zzz */}
          <text x="86" y="38" fontSize="14" fontWeight="700" fill="#94A3B8" fontFamily="monospace">Zzz</text>
        </svg>
      );

    case 'coffee_spirit':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label="冰美式咖啡精靈插畫">
          <ellipse cx="60" cy="108" rx="26" ry="5" fill="#0F172A" opacity="0.2" />
          {/* Cup */}
          <path
            d="M36 42 L84 42 L76 100 L44 100 Z"
            fill="#F8FAFC"
            stroke="#1E293B"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Coffee liquid inside */}
          <path d="M40 58 L80 58 L75 96 L45 96 Z" fill="#78350F" />
          {/* Lid & Straw */}
          <rect x="33" y="34" width="54" height="10" rx="4" fill="#E2E8F0" stroke="#1E293B" strokeWidth="3" />
          <path d="M64 34 L72 14" stroke="#10B981" strokeWidth="4.5" strokeLinecap="round" />
          {/* Wide awake eyes */}
          <circle cx="50" cy="72" r="5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
          <circle cx="70" cy="72" r="5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
          <circle cx="50" cy="72" r="2" fill="#0F172A" />
          <circle cx="70" cy="72" r="2" fill="#0F172A" />
          {/* Shaking energy lines */}
          <path d="M24 55 L18 48 M22 70 L14 70" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M96 55 L102 48 M98 70 L106 70" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M52 84 Q60 80 68 84" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'system_crash':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label="當機選課系統插畫">
          <ellipse cx="60" cy="108" rx="32" ry="5" fill="#0F172A" opacity="0.2" />
          {/* Monitor */}
          <rect x="22" y="26" width="76" height="58" rx="8" fill="#1E293B" stroke="#0F172A" strokeWidth="3" />
          <rect x="29" y="33" width="62" height="42" rx="4" fill="#0F172A" />
          <path d="M50 84 L46 98 L74 98 L70 84 Z" fill="#475569" stroke="#0F172A" strokeWidth="2.5" />
          {/* X_X Error Face */}
          <path d="M40 46 L48 54 M48 46 L40 54" stroke="#F87171" strokeWidth="3" strokeLinecap="round" />
          <path d="M72 46 L80 54 M80 46 L72 54" stroke="#F87171" strokeWidth="3" strokeLinecap="round" />
          <path d="M48 64 Q60 58 72 64" fill="none" stroke="#FBBF24" strokeWidth="3" strokeLinecap="round" />
          {/* Warning triangle */}
          <polygon points="94,16 108,38 80,38" fill="#F59E0B" stroke="#0F172A" strokeWidth="2.5" strokeLinejoin="round" />
          <line x1="94" y1="24" x2="94" y2="31" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="94" cy="34.5" r="1.2" fill="#0F172A" />
        </svg>
      );

    case 'senior_mentor':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label="直屬學長姐小生物插畫">
          <ellipse cx="60" cy="108" rx="30" ry="5" fill="#0F172A" opacity="0.2" />
          {/* Creature body */}
          <path
            d="M28 92 C24 38, 96 38, 92 92 C92 102, 28 102, 28 92 Z"
            fill="#FDE68A"
            stroke="#1E293B"
            strokeWidth="3"
          />
          {/* Graduation / Senior cap or beret */}
          <path d="M36 42 Q60 22 84 42 Z" fill="#312E81" stroke="#1E293B" strokeWidth="2.5" />
          <circle cx="60" cy="27" r="3" fill="#F59E0B" stroke="#1E293B" strokeWidth="1.5" />
          {/* Confident eyes */}
          <circle cx="48" cy="62" r="3.5" fill="#1E293B" />
          <circle cx="72" cy="62" r="3.5" fill="#1E293B" />
          <path d="M52 72 Q60 79 68 72" fill="none" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
          {/* Boba tea cup */}
          <rect x="80" y="64" width="18" height="26" rx="3" fill="#FDBA74" stroke="#1E293B" strokeWidth="2.5" />
          <line x1="89" y1="64" x2="92" y2="52" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
          <circle cx="85" cy="84" r="2" fill="#1E293B" />
          <circle cx="92" cy="85" r="2" fill="#1E293B" />
          <circle cx="88" cy="80" r="2" fill="#1E293B" />
        </svg>
      );

    case 'freshman_creature':
    default:
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label="彰師英語系小生物插畫">
          <ellipse cx="60" cy="108" rx="32" ry="5" fill="#0F172A" opacity="0.2" />
          {/* Cute round NCUE English Creature */}
          <path
            d="M26 90 C22 36, 98 36, 94 90 C94 102, 26 102, 26 90 Z"
            fill="#FAF7F0"
            stroke="#1E293B"
            strokeWidth="3.2"
          />
          {/* Tiny ears/sprout */}
          <path d="M60 36 Q60 22 70 18" fill="none" stroke="#10B981" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="72" cy="18" rx="6" ry="3.5" transform="rotate(-20 72 18)" fill="#10B981" stroke="#1E293B" strokeWidth="2" />
          {/* Holding big dictionary */}
          <rect x="34" y="76" width="52" height="22" rx="4" fill="#DC2626" stroke="#1E293B" strokeWidth="2.5" />
          <line x1="42" y1="81" x2="78" y2="81" stroke="#FEF3C7" strokeWidth="2" strokeLinecap="round" />
          <text x="45" y="93" fontSize="9" fontWeight="700" fill="#FEF3C7" fontFamily="serif">OXFORD</text>
          {/* Blush */}
          <ellipse cx="39" cy="63" rx="5" ry="3" fill="#FDA4AF" opacity="0.7" />
          <ellipse cx="81" cy="63" rx="5" ry="3" fill="#FDA4AF" opacity="0.7" />
          {/* Reactive Eyes & Mouth */}
          {isStressed ? (
            <>
              <path d="M43 52 L51 57 L43 60" fill="none" stroke="#1E293B" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M77 52 L69 57 L77 60" fill="none" stroke="#1E293B" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M53 67 Q60 62 67 67" fill="none" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M88 46 Q94 52 88 56 Q82 52 88 46 Z" fill="#38BDF8" stroke="#1E293B" strokeWidth="1.5" />
            </>
          ) : isHappy ? (
            <>
              <path d="M43 56 Q48 50 53 56" fill="none" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
              <path d="M67 56 Q72 50 77 56" fill="none" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
              <path d="M52 64 Q60 72 68 64" fill="none" stroke="#1E293B" strokeWidth="2.8" strokeLinecap="round" />
            </>
          ) : (
            <>
              <circle cx="48" cy="56" r="3.8" fill="#1E293B" />
              <circle cx="72" cy="56" r="3.8" fill="#1E293B" />
              <circle cx="49.5" cy="54.5" r="1.2" fill="#FFFFFF" />
              <circle cx="73.5" cy="54.5" r="1.2" fill="#FFFFFF" />
              <path d="M55 65 Q60 69 65 65" fill="none" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
            </>
          )}
        </svg>
      );
  }
};
