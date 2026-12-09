import { cn } from "@/lib/utils";

// A four-point star with concave sides, drawn in a 24×24 box.
const SPARKLE_PATH =
  "M12 0C12.6 7.4 16.6 11.4 24 12C16.6 12.6 12.6 16.6 12 24C11.4 16.6 7.4 12.6 0 12C7.4 11.4 11.4 7.4 12 0Z";

/**
 * One static sparkle: cream fill with a hairline outline that stays 1px at any size.
 * Sized with `size` (any CSS length) and placed by its parent.
 */
export function Sparkle({ size, className }: { size: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      focusable="false"
      className={cn("overflow-visible", className)}
      style={{ width: size, height: size }}
    >
      <path
        d={SPARKLE_PATH}
        fill="#FFF4DC"
        stroke="#111111"
        strokeWidth={1}
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

// Each star is centred on its point. Offsets and sizes are in `em`, so the halo
// scales with the label's font size (cap height ≈ 0.7em in Space Grotesk).
const HALO = [
  { size: "0.68em", left: "-0.3em", top: "-0.2em" }, // top-left, largest
  { size: "0.44em", left: "calc(100% + 0.3em)", top: "-0.32em" }, // top-right, smallest
  { size: "0.55em", left: "calc(100% + 0.62em)", top: "calc(100% - 0.02em)" }, // bottom-right, medium
];

/**
 * Three sparkles around the active nav label. Absolutely positioned over the label's box,
 * so they never move the label. The parent must be `relative`; pass `className` to
 * change the box they surround (defaults to the parent's whole box).
 */
export function ActiveSparkles({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("pointer-events-none absolute inset-0", className)}>
      {HALO.map(({ size, left, top }) => (
        <span key={`${left}-${top}`} className="absolute" style={{ left, top }}>
          <Sparkle size={size} className="block -translate-x-1/2 -translate-y-1/2" />
        </span>
      ))}
    </span>
  );
}
