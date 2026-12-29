/** Pages with their own steps, sign-in or tools keep the whole screen: no site header, footer or bottom menu there. */
export const hasOwnNavigation = (path: string) => /^(\/\w\w)?\/(demo|account|admin)(\/|$)/.test(path);
export const isHome = (path: string) => /^\/(\w\w\/?)?$/.test(path);
