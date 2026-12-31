/** Colour of the browser bar in each theme: the page ground. */
export const THEME_BAR = { light: "#fbfaff", dark: "#0d0e1a" } as const;

/**
 * Runs before first paint: dark, unless the visitor chose the light theme with the switch (the device's own setting does not count).
 * A visitor with an account is marked too, so the panels do not flash the sign-in form (see ui.tsx).
 * Phones with 2 GB of memory or less are marked as well: they get the site without the decorative motion (globals.css).
 * Every page stays blank inside a frame of another site, so nobody can lay their own buttons over a panel or the sign-up form
 * (GitHub Pages cannot send the frame-ancestors header). stop() ends the loading, or React would draw the page again.
 * On /demo/?business=… the list of samples stays unseen until the chosen one takes its place (DemoGate.tsx).
 * E-mail links and Google come back to /account/; who started in another language goes on to the panel in it (keys.ts).
 * stop() comes first: after location.replace() it would call off that very move and leave an empty page.
 */
export const themeScript = "(function(){try{if(/^\\/account\\/?$/.test(location.pathname)&&/[?&#](code|error|access_token)=/.test(location.href)){var g=localStorage.getItem('aysa-auth-lang');if(/^(en|fr|ar)$/.test(g)){stop();location.replace('/'+g+'/account/'+location.search+location.hash);return}}}catch(e){}var d=document.documentElement;try{if(localStorage.getItem('site-theme')==='light')d.dataset.theme='light'}catch(e){}try{if(/[?&#](code|access_token)=/.test(location.href)||Object.keys(localStorage).some(function(k){return/^sb-.+-auth-token$/.test(k)}))d.dataset.member=''}catch(e){}if(top!==self){var o=0;try{o=top.location.origin===location.origin}catch(e){}if(!o){d.style.setProperty('display','none','important');stop()}}if(/^(\\/(en|fr|ar))?\\/demo\\//.test(location.pathname)&&/[?&]business=/.test(location.search))d.dataset.chosen='';if(navigator.deviceMemory<=2)d.dataset.lite=''})()";
