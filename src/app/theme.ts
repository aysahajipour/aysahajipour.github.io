/** Colour of the browser bar in each theme: the page ground. */
export const THEME_BAR = { light: "#fbfaff", dark: "#0d0e1a" } as const;

/**
 * Runs before first paint: the visitor's own choice, otherwise the theme of the phone or computer.
 * A visitor with an account is marked too, so the panels do not flash the sign-in form (see ui.tsx).
 * Phones with 2 GB of memory or less are marked as well: they get the site without the decorative motion (globals.css).
 * The two panels stay blank inside a frame of another site, so nobody can lay their own buttons over them
 * (GitHub Pages cannot send the frame-ancestors header).
 * It keeps listening, so the page changes together with the device (for example at sunset).
 */
export const themeScript = "(function(){var m=matchMedia('(prefers-color-scheme: light)'),d=document.documentElement;function f(){var s=null;try{s=localStorage.getItem('site-theme')}catch(e){}if(s?s==='light':m.matches)d.dataset.theme='light';else delete d.dataset.theme}f();try{if(/[?&#](code|access_token)=/.test(location.href)||Object.keys(localStorage).some(function(k){return/^sb-.+-auth-token$/.test(k)}))d.dataset.member=''}catch(e){}if(top!==self&&/^\\/(account|admin)\\//.test(location.pathname)){var o=0;try{o=top.location.origin===location.origin}catch(e){}if(!o)d.style.setProperty('display','none','important')}if(navigator.deviceMemory<=2)d.dataset.lite='';if(m.addEventListener)m.addEventListener('change',f)})()";
