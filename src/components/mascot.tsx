"use client";

import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import messages from "@/messages/ru.json";
import { cn } from "@/lib/utils";

export type MascotPose = "wave" | "read" | "coin" | "look" | "sparkle" | "sleepy";

function poseForPath(pathname: string): MascotPose {
  if (
    pathname.startsWith("/abiturient") ||
    pathname.startsWith("/program") ||
    pathname.startsWith("/universities") ||
    pathname.startsWith("/food")
  ) {
    return "read";
  }
  if (pathname.startsWith("/budget")) return "coin";
  if (pathname.startsWith("/cities")) return "look";
  if (pathname.startsWith("/favorites") || pathname.startsWith("/compare")) {
    return "sparkle";
  }
  return "wave";
}

/**
 * Barik — the SaveUpStud mascot: a snow leopard cub, symbol of Kazakhstan,
 * in a graduation cap with a tenge coin. Pose and animation follow the page.
 */
export function Mascot({ className = "w-44", pose }: { className?: string; pose?: MascotPose }) {
  const pathname = usePathname() ?? "/";
  const activePose = pose ?? poseForPath(pathname);

  return (
    <motion.span
      key={activePose}
      className="inline-block"
      initial={{ opacity: 0, y: 10, rotate: -2 }}
      animate={{ opacity: 1, y: 0, rotate: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      aria-hidden="false"
    >
      <svg
        viewBox="0 0 260 240"
        role="img"
        aria-label={messages.mascot.name}
        className={cn("mascot", `mascot-pose-${activePose}`, className)}
      >
        <circle cx="130" cy="122" r="112" fill="#eef0ff" />
        <circle
          cx="130"
          cy="122"
          r="112"
          fill="none"
          stroke="#312e81"
          strokeWidth="3"
          strokeDasharray="2 10"
          strokeLinecap="round"
          opacity="0.35"
        />

        {/* tail */}
        <g className="mascot-tail">
          <path
            d="M168 196 Q238 190 234 128 Q231 82 188 82 Q168 82 166 104 Q164 128 188 130"
            fill="none"
            stroke="#231942"
            strokeWidth="34"
            strokeLinecap="round"
          />
          <path
            d="M168 196 Q238 190 234 128 Q231 82 188 82 Q168 82 166 104 Q164 128 188 130"
            fill="none"
            stroke="#ffffff"
            strokeWidth="24"
            strokeLinecap="round"
          />
          <path
            d="M214 168 l14 -4 M226 140 l14 -2 M222 112 l13 2 M204 90 l12 6"
            stroke="#a5b4c8"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </g>

        {/* body */}
        <ellipse
          cx="108"
          cy="188"
          rx="58"
          ry="40"
          fill="#ffffff"
          stroke="#231942"
          strokeWidth="4"
        />
        {/* feet */}
        <g className="mascot-feet">
          <ellipse
            cx="84"
            cy="222"
            rx="24"
            ry="11"
            fill="#ffffff"
            stroke="#231942"
            strokeWidth="4"
          />
          <ellipse
            cx="136"
            cy="222"
            rx="24"
            ry="11"
            fill="#ffffff"
            stroke="#231942"
            strokeWidth="4"
          />
          <path
            d="M78 218 l0 6 M90 218 l0 6 M130 218 l0 6 M142 218 l0 6"
            stroke="#231942"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>

        {/* coin in left paw */}
        <g className="mascot-coin">
          <circle cx="48" cy="196" r="25" fill="#fbbf24" stroke="#231942" strokeWidth="4" />
          <text
            x="48"
            y="205"
            textAnchor="middle"
            fontSize="26"
            fontWeight="700"
            fill="#92400e"
            fontFamily="system-ui, sans-serif"
          >
            ₸
          </text>
        </g>
        <circle cx="68" cy="214" r="11" fill="#ffffff" stroke="#231942" strokeWidth="4" />

        {/* book in right paw */}
        <g className="mascot-arm">
          <rect
            x="150"
            y="138"
            width="30"
            height="44"
            rx="6"
            fill="#3730a3"
            stroke="#231942"
            strokeWidth="4"
            transform="rotate(10 165 160)"
          />
          <path
            d="M156 150 l18 -3 M158 162 l18 -3"
            stroke="#2dd4bf"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <circle cx="176" cy="176" r="14" fill="#ffffff" stroke="#231942" strokeWidth="4" />
        </g>

        {/* scarf */}
        <ellipse
          cx="108"
          cy="132"
          rx="52"
          ry="17"
          fill="#3730a3"
          stroke="#231942"
          strokeWidth="4"
        />

        {/* head group */}
        <g className="mascot-head">
          <circle cx="66" cy="48" r="17" fill="#ffffff" stroke="#231942" strokeWidth="4" />
          <circle cx="152" cy="48" r="17" fill="#ffffff" stroke="#231942" strokeWidth="4" />
          <circle cx="66" cy="48" r="7" fill="#fbcfe8" />
          <circle cx="152" cy="48" r="7" fill="#fbcfe8" />
          <circle cx="108" cy="86" r="54" fill="#ffffff" stroke="#231942" strokeWidth="4" />

          {/* cap */}
          <g className="mascot-cap">
            <polygon
              points="108,6 172,34 108,62 44,34"
              fill="#312e81"
              stroke="#231942"
              strokeWidth="4"
              strokeLinejoin="round"
            />
            <path
              d="M78 48 Q108 64 138 48 L138 64 Q108 78 78 64 Z"
              fill="#312e81"
              stroke="#231942"
              strokeWidth="4"
              strokeLinejoin="round"
            />
            <line
              x1="168"
              y1="34"
              x2="168"
              y2="70"
              stroke="#f59e0b"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <rect
              x="160"
              y="70"
              width="15"
              height="20"
              rx="4"
              fill="#f59e0b"
              stroke="#231942"
              strokeWidth="3"
            />
            <circle cx="168" cy="34" r="5" fill="#f59e0b" stroke="#231942" strokeWidth="3" />
          </g>

          {/* eyes */}
          <g className="mascot-eyes">
            <circle cx="86" cy="88" r="14" fill="#ffffff" stroke="#231942" strokeWidth="3.5" />
            <circle cx="130" cy="88" r="14" fill="#ffffff" stroke="#231942" strokeWidth="3.5" />
            <circle cx="86" cy="90" r="9" fill="#14b8a6" />
            <circle cx="130" cy="90" r="9" fill="#14b8a6" />
            <circle cx="86" cy="92" r="5" fill="#111827" />
            <circle cx="130" cy="92" r="5" fill="#111827" />
            <circle cx="88" cy="86" r="2.6" fill="#ffffff" />
            <circle cx="132" cy="86" r="2.6" fill="#ffffff" />
          </g>

          {/* nose and mouth */}
          <path
            d="M100 108 Q108 102 116 108 Q108 118 100 108 Z"
            fill="#f472b6"
            stroke="#231942"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path
            d="M108 114 Q100 124 90 118 M108 114 Q116 124 126 118"
            fill="none"
            stroke="#231942"
            strokeWidth="3.5"
            strokeLinecap="round"
          />

          {/* cheeks, whiskers, spots */}
          <ellipse cx="74" cy="110" rx="10" ry="6" fill="#fbcfe8" />
          <ellipse cx="142" cy="110" rx="10" ry="6" fill="#fbcfe8" />
          <path
            d="M58 102 L36 98 M58 112 L38 114 M158 102 L180 98 M158 112 L178 114"
            stroke="#231942"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.65"
          />
          <circle cx="70" cy="122" r="3" fill="#94a3b8" />
          <circle cx="146" cy="122" r="3" fill="#94a3b8" />
          <circle cx="108" cy="66" r="3" fill="#94a3b8" />
        </g>

        {/* sparkles */}
        <path
          className="mascot-sparkle mascot-sparkle-a"
          d="M36 52 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3 Z"
          fill="#f59e0b"
        />
        <path
          className="mascot-sparkle mascot-sparkle-b"
          d="M224 66 l2.5 7 7 2.5 -7 2.5 -2.5 7 -2.5 -7 -7 -2.5 7 -2.5 Z"
          fill="#14b8a6"
        />
        <path
          className="mascot-sparkle mascot-sparkle-c"
          d="M40 150 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2 Z"
          fill="#8b5cf6"
        />
      </svg>
    </motion.span>
  );
}
