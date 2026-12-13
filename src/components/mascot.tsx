import messages from "@/messages/ru.json";

export function Mascot({ className = "w-44" }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 190" role="img" aria-label={messages.mascot.name} className={className}>
      {/* ears */}
      <path
        d="M52 62 L38 30 L78 42 Z"
        fill="#f9a8d4"
        stroke="#db2777"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path
        d="M168 62 L182 30 L142 42 Z"
        fill="#f9a8d4"
        stroke="#db2777"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      {/* head / body */}
      <ellipse cx="110" cy="108" rx="78" ry="62" fill="#fbcfe8" stroke="#db2777" strokeWidth="4" />
      {/* graduation cap */}
      <polygon
        points="110,18 190,48 110,78 30,48"
        fill="#0f766e"
        stroke="#115e59"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path d="M62 58 L62 86 Q110 108 158 86 L158 58 Q110 80 62 58 Z" fill="#115e59" />
      <line
        x1="176"
        y1="42"
        x2="176"
        y2="78"
        stroke="#f59e0b"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <circle cx="176" cy="84" r="8" fill="#f59e0b" stroke="#b45309" strokeWidth="3" />
      {/* eyes */}
      <circle cx="78" cy="100" r="7" fill="#1f2937" />
      <circle cx="142" cy="100" r="7" fill="#1f2937" />
      <circle cx="80" cy="97" r="2.5" fill="#ffffff" />
      <circle cx="144" cy="97" r="2.5" fill="#ffffff" />
      {/* snout */}
      <ellipse cx="110" cy="124" rx="26" ry="19" fill="#f9a8d4" stroke="#db2777" strokeWidth="4" />
      <circle cx="100" cy="124" r="4" fill="#be185d" />
      <circle cx="120" cy="124" r="4" fill="#be185d" />
      {/* smile */}
      <path
        d="M92 146 Q110 158 128 146"
        fill="none"
        stroke="#be185d"
        strokeWidth="4"
        strokeLinecap="round"
      />
      {/* coin */}
      <circle cx="178" cy="128" r="22" fill="#fbbf24" stroke="#b45309" strokeWidth="4" />
      <text
        x="178"
        y="137"
        textAnchor="middle"
        fontSize="24"
        fontWeight="700"
        fill="#92400e"
        fontFamily="system-ui, sans-serif"
      >
        ₸
      </text>
      {/* cheeks */}
      <circle cx="58" cy="124" r="10" fill="#f472b6" opacity="0.45" />
      <circle cx="162" cy="124" r="10" fill="#f472b6" opacity="0.45" />
    </svg>
  );
}
