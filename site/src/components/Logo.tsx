import { useId } from "react";
import { MARK_DROPLET, MARK_SLASH, WORDMARK_PATH, WORDMARK_WIDTH, WORDMARK_CAP } from "../brand/logoPaths";

type Tone = "gradient" | "light" | "dark";

interface MarkProps {
  size?: number;
  tone?: Tone;
  className?: string;
  /** Animate the contour drawing in, then fill (hero load choreography). */
  draw?: boolean;
  title?: string;
}

export function LogoMark({ size = 28, tone = "gradient", className, draw = false, title }: MarkProps) {
  const uid = useId().replace(/:/g, "");
  const fill = tone === "gradient" ? `url(#g${uid})` : tone === "light" ? "#F5F7FA" : "#0A0C10";
  return (
    <svg
      className={`logo-mark${draw ? " logo-mark--draw" : ""}${className ? " " + className : ""}`}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <defs>
        <mask id={`m${uid}`} maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="64">
          <rect width="64" height="64" fill="#000" />
          <path d={MARK_DROPLET} fill="#fff" />
          <path d={MARK_SLASH} fill="#000" />
        </mask>
        {tone === "gradient" && (
          <linearGradient id={`g${uid}`} x1="8" y1="4" x2="56" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#2E8BFF" />
            <stop offset="1" stopColor="#26D0B5" />
          </linearGradient>
        )}
      </defs>
      {draw && <path className="logo-mark__trace" d={MARK_DROPLET} pathLength={1} fill="none" stroke={tone === "dark" ? "#0A0C10" : "#7FC0FF"} strokeWidth={1.6} />}
      <rect className="logo-mark__fill" width="64" height="64" fill={fill} mask={`url(#m${uid})`} />
    </svg>
  );
}

interface LockupProps {
  height?: number;
  tone?: Tone;
  wordColor?: string;
  className?: string;
  draw?: boolean;
}

/** Horizontal lockup: mark + outlined HYDROTRONICS wordmark (no font dependency). */
export function LogoLockup({ height = 28, tone = "gradient", wordColor = "#F5F7FA", className, draw = false }: LockupProps) {
  const targetCap = 30; // cap height in a 64-unit mark
  const sc = targetCap / WORDMARK_CAP;
  const gap = 22;
  const total = 64 + gap + WORDMARK_WIDTH * sc;
  const base = 32 + targetCap / 2;
  return (
    <span className={`logo-lockup${className ? " " + className : ""}`} style={{ height }}>
      <LogoMark size={height} tone={tone} draw={draw} />
      <svg
        className="logo-wordmark"
        height={height}
        viewBox={`0 0 ${(total - 64).toFixed(2)} 64`}
        aria-hidden="true"
        focusable="false"
      >
        <g transform={`translate(${gap - 0} ${base.toFixed(2)}) scale(${sc.toFixed(5)})`}>
          <path d={WORDMARK_PATH} fill={wordColor} />
        </g>
      </svg>
      <span className="sr-only">Hydrotronics</span>
    </span>
  );
}
