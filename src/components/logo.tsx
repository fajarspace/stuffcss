/**
 * The stuffcss mark: four UI primitives (a rounded corner, a dot, a card, a curve) on a 2×2 grid,
 * which together read as an S. Monochrome by default; `color` paints it in the maximalism pops.
 */
export function LogoMark({ color = false, className }: { color?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} data-color={color || undefined} aria-hidden="true">
      <path className="logo-part logo-part-1" d="M14 14H0A14 14 0 0 1 14 0Z" />
      <circle className="logo-part logo-part-2" cx="25" cy="7" r="7" />
      <rect className="logo-part logo-part-3" x="0" y="18" width="14" height="14" rx="2.5" />
      <path className="logo-part logo-part-4" d="M18 18H32A14 14 0 0 1 18 32Z" />
    </svg>
  );
}

/** Mark + wordmark, set in Google Sans. */
export function Logo() {
  return (
    <span className="logo">
      <LogoMark className="logo-mark" />
      <span className="logo-word">stuffcss</span>
    </span>
  );
}
