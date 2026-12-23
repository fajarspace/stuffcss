/**
 * Runs before paint. Applies a saved light/dark choice so it never flashes, and sets data-motion when the
 * visitor allows motion: only then do scroll reveals start hidden, so without JS everything stays visible.
 * data-top marks a page at its top, where the landing header blends into the hero; ScrollEffects keeps it current.
 */
export const themeScript = `(function(){var d=document.documentElement;try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")d.dataset.theme=t}catch(e){}if(window.matchMedia&&!matchMedia("(prefers-reduced-motion: reduce)").matches)d.dataset.motion="";d.dataset.top=""})()`;
