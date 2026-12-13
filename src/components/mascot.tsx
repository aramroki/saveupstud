import messages from "@/messages/ru.json";

/**
 * Seiv — the SaveUpStud mascot: a tiny student with a tenge coin.
 * Hand-drawn doodle style to match the pastel design language.
 */
export function Mascot({ className = "w-44" }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 210" role="img" aria-label={messages.mascot.name} className={className}>
      {/* legs and shoes */}
      <path d="M92 168 L88 192" stroke="#161616" strokeWidth="10" strokeLinecap="round" />
      <path d="M130 168 L136 192" stroke="#161616" strokeWidth="10" strokeLinecap="round" />
      <ellipse cx="84" cy="198" rx="16" ry="7" fill="#161616" />
      <ellipse cx="142" cy="198" rx="16" ry="7" fill="#161616" />
      {/* waving arm */}
      <path
        d="M66 122 Q38 104 34 76"
        fill="none"
        stroke="#161616"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <circle cx="34" cy="68" r="11" fill="#ffd9b3" stroke="#161616" strokeWidth="4" />
      {/* body hoodie */}
      <rect
        x="68"
        y="108"
        width="84"
        height="68"
        rx="24"
        fill="#bfe3a8"
        stroke="#161616"
        strokeWidth="5"
      />
      {/* arm holding coin */}
      <path
        d="M152 128 Q178 138 184 158"
        fill="none"
        stroke="#161616"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <circle cx="186" cy="166" r="17" fill="#fbbf24" stroke="#161616" strokeWidth="4" />
      <text
        x="186"
        y="174"
        textAnchor="middle"
        fontSize="19"
        fontWeight="700"
        fill="#161616"
        fontFamily="system-ui, sans-serif"
      >
        ₸
      </text>
      {/* head */}
      <circle cx="110" cy="74" r="42" fill="#ffd9b3" stroke="#161616" strokeWidth="5" />
      {/* cap */}
      <path
        d="M70 58 Q110 18 150 58 L150 66 Q110 48 70 66 Z"
        fill="#14b8a6"
        stroke="#161616"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path d="M146 52 L176 62" stroke="#161616" strokeWidth="7" strokeLinecap="round" />
      <circle cx="182" cy="64" r="6" fill="#fbbf24" stroke="#161616" strokeWidth="3" />
      {/* face */}
      <circle cx="94" cy="78" r="4.5" fill="#161616" />
      <circle cx="126" cy="78" r="4.5" fill="#161616" />
      <path
        d="M98 94 Q110 104 122 94"
        fill="none"
        stroke="#161616"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <circle cx="80" cy="92" r="7" fill="#f9a8d4" opacity="0.7" />
      <circle cx="140" cy="92" r="7" fill="#f9a8d4" opacity="0.7" />
      {/* sparkles */}
      <path d="M36 40 l0 12 M30 46 l12 0" stroke="#161616" strokeWidth="4" strokeLinecap="round" />
      <path
        d="M188 96 l0 10 M183 101 l10 0"
        stroke="#161616"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}
