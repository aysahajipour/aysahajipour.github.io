/** Colour of the browser bar in each theme: the page ground. */
export const THEME_BAR = { light: "#fbfaff", dark: "#0d0e1a" } as const;

/**
 * Runs before first paint: the visitor's own choice, otherwise the theme of the phone or computer.
 * It keeps listening, so the page changes together with the device (for example at sunset).
 */
export const themeScript = "(function(){var m=matchMedia('(prefers-color-scheme: light)'),d=document.documentElement;function f(){var s=null;try{s=localStorage.getItem('site-theme')}catch(e){}if(s?s==='light':m.matches)d.dataset.theme='light';else delete d.dataset.theme}f();if(m.addEventListener)m.addEventListener('change',f)})()";
