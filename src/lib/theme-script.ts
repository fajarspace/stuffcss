/**
 * Runs before paint. Applies a saved light/dark choice so it never flashes, and sets data-motion when the
 * visitor allows motion: only then do scroll reveals start hidden, so without JS everything stays visible.
 */
export const themeScript = `(function(){var d=document.documentElement;try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")d.dataset.theme=t}catch(e){}if(window.matchMedia&&!matchMedia("(prefers-reduced-motion: reduce)").matches)d.dataset.motion=""})()`;
