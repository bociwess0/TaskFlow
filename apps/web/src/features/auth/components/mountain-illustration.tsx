import { cn } from "@/lib/utils";

/**
 * Layered mountains in mist for the sign-in panel, drawn with theme colors (no image files).
 * Far ridges are lighter; fog bands fade into the page background.
 */
export function MountainIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 600 420"
      preserveAspectRatio="xMidYMax slice"
      className={cn("h-full w-full", className)}
      aria-hidden
    >
      <defs>
        <linearGradient id="mist-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: "var(--background)", stopOpacity: 0 }} />
          <stop offset="1" style={{ stopColor: "var(--primary)", stopOpacity: 0.08 }} />
        </linearGradient>
        <linearGradient id="mist-fog" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: "var(--background)", stopOpacity: 0 }} />
          <stop offset="0.6" style={{ stopColor: "var(--background)", stopOpacity: 0.85 }} />
          <stop offset="1" style={{ stopColor: "var(--background)", stopOpacity: 1 }} />
        </linearGradient>
        <linearGradient id="mist-snow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: "var(--card)", stopOpacity: 0.95 }} />
          <stop offset="1" style={{ stopColor: "var(--card)", stopOpacity: 0 }} />
        </linearGradient>
        <filter id="mist-blur" x="-10%" y="-50%" width="120%" height="200%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
      </defs>

      <rect width="600" height="420" fill="url(#mist-sky)" />

      {/* Far ridge */}
      <path
        d="M0 250 L70 205 L130 230 L210 170 L280 215 L360 160 L430 205 L500 175 L600 220 L600 420 L0 420 Z"
        className="fill-primary/15"
      />
      <path
        d="M0 270 H600 V300 H0 Z"
        fill="url(#mist-fog)"
        filter="url(#mist-blur)"
        opacity="0.7"
      />

      {/* Main peak with snow */}
      <path
        d="M0 330 L60 280 L110 240 L150 175 L185 120 L215 150 L245 135 L290 200 L330 240 L380 270 L440 300 L520 320 L600 330 L600 420 L0 420 Z"
        className="fill-sidebar/55"
      />
      <path
        d="M150 175 L185 120 L215 150 L245 135 L268 168 L240 160 L222 182 L200 158 L178 190 Z"
        fill="url(#mist-snow)"
      />

      {/* Second peak */}
      <path
        d="M360 340 L430 260 L470 225 L500 250 L545 300 L600 330 L600 420 L360 420 Z"
        className="fill-sidebar/35"
      />

      {/* Foreground ridge */}
      <path
        d="M0 370 L90 340 L170 355 L260 330 L350 360 L450 345 L600 370 L600 420 L0 420 Z"
        className="fill-sidebar/70"
      />

      {/* Fog over the valley */}
      <ellipse
        cx="160"
        cy="355"
        rx="260"
        ry="40"
        className="fill-background"
        opacity="0.75"
        filter="url(#mist-blur)"
      />
      <ellipse
        cx="480"
        cy="372"
        rx="240"
        ry="38"
        className="fill-background"
        opacity="0.7"
        filter="url(#mist-blur)"
      />
      <rect y="300" width="600" height="120" fill="url(#mist-fog)" />
    </svg>
  );
}
