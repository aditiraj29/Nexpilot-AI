// NexPilot AI — custom technical logo mark
// Hexagonal neural node with circuit lines

interface NexLogoProps {
  size?: number;
}

export default function NexLogo({ size = 36 }: NexLogoProps) {
  const s = size;
  return (
    <svg
      width={s}
      height={s}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="hexGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6366f1" />
          <stop offset="100%" stopColor="#8b5cf6" />
        </linearGradient>
        <linearGradient id="glowGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#818cf8" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#a78bfa" stopOpacity="0.2" />
        </linearGradient>
      </defs>

      {/* Outer hexagon */}
      <path
        d="M20 2 L35 10.5 L35 29.5 L20 38 L5 29.5 L5 10.5 Z"
        fill="url(#hexGrad)"
        opacity="0.15"
      />
      <path
        d="M20 2 L35 10.5 L35 29.5 L20 38 L5 29.5 L5 10.5 Z"
        stroke="url(#hexGrad)"
        strokeWidth="1.2"
        fill="none"
      />

      {/* Inner hexagon */}
      <path
        d="M20 9 L29 14 L29 26 L20 31 L11 26 L11 14 Z"
        fill="url(#hexGrad)"
        opacity="0.2"
      />

      {/* Center node */}
      <circle cx="20" cy="20" r="3.5" fill="url(#hexGrad)" />
      <circle cx="20" cy="20" r="2" fill="white" opacity="0.9" />

      {/* Circuit lines from center to corners */}
      <line x1="20" y1="20" x2="20" y2="9" stroke="#818cf8" strokeWidth="1" opacity="0.7" />
      <line x1="20" y1="20" x2="29" y2="14" stroke="#818cf8" strokeWidth="1" opacity="0.7" />
      <line x1="20" y1="20" x2="29" y2="26" stroke="#818cf8" strokeWidth="1" opacity="0.7" />
      <line x1="20" y1="20" x2="20" y2="31" stroke="#818cf8" strokeWidth="1" opacity="0.7" />
      <line x1="20" y1="20" x2="11" y2="26" stroke="#818cf8" strokeWidth="1" opacity="0.7" />
      <line x1="20" y1="20" x2="11" y2="14" stroke="#818cf8" strokeWidth="1" opacity="0.7" />

      {/* Corner nodes */}
      <circle cx="20" cy="9"  r="1.8" fill="#818cf8" />
      <circle cx="29" cy="14" r="1.8" fill="#818cf8" />
      <circle cx="29" cy="26" r="1.8" fill="#818cf8" />
      <circle cx="20" cy="31" r="1.8" fill="#818cf8" />
      <circle cx="11" cy="26" r="1.8" fill="#818cf8" />
      <circle cx="11" cy="14" r="1.8" fill="#818cf8" />

      {/* Tick marks on outer hex edges — circuit detail */}
      <line x1="27.5" y1="10.5" x2="27.5" y2="13" stroke="#6366f1" strokeWidth="0.8" opacity="0.5" />
      <line x1="12.5" y1="10.5" x2="12.5" y2="13" stroke="#6366f1" strokeWidth="0.8" opacity="0.5" />
      <line x1="6.5"  y1="22"   x2="9"    y2="22" stroke="#6366f1" strokeWidth="0.8" opacity="0.5" />
      <line x1="31"   y1="22"   x2="33.5" y2="22" stroke="#6366f1" strokeWidth="0.8" opacity="0.5" />
    </svg>
  );
}
