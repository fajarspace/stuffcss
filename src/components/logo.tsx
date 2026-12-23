/** The S of the logo, as a stroke in the 32×32 tile. */
export const LOGO_S = "M23.5 8.75H12.6A3.625 3.625 0 0 0 12.6 16H19.4A3.625 3.625 0 0 1 19.4 23.25H8.5";

/** The stuffcss mark: an S cut out of a rounded tile, like a component on a page. Files for other uses are in brand/. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect className="logo-tile" width="32" height="32" rx="8" />
      <path className="logo-s" d={LOGO_S} />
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
