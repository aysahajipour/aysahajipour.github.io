/** Five pairs of the site's colours, handed out in the order of lib/demos.ts: with two, three or five cards in a row,
 *  no card has the colour of the one beside, above or below it. Reordering the samples means checking this again (tests/lib.test.mjs). */
const pairs = {
  ice: ["#5ad7ff", "#4c63ff"],
  mint: ["#6ff2c0", "#2f8fe0"],
  pink: ["#ff7ac3", "#7c4dff"],
  violet: ["#b794ff", "#3d6bff"],
  rose: ["#c77dff", "#e0409a"],
} as const;
export const demoColours = {
  clinic: pairs.ice,
  shop: pairs.mint,
  restaurant: pairs.pink,
  interior: pairs.violet,
  hotel: pairs.rose,
  fitness: pairs.mint,
  education: pairs.ice,
  law: pairs.violet,
  beauty: pairs.rose,
  realestate: pairs.pink,
} satisfies Record<string, readonly [string, string]>;
