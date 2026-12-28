import next from "eslint-config-next/core-web-vitals";
import typescript from "eslint-config-next/typescript";

const config = [
  { ignores: [".next/**", "out/**", "next-env.d.ts", "src/app/{en,fr,ar}/**", "src/editions/**", "public/showcase/*-{en,fr,ar}/**"] },
  ...next,
  ...typescript,
  {
    rules: {
      // The pages are built once for everyone, so what only the browser knows (session, draft, theme) is read after they appear.
      "react-hooks/set-state-in-effect": "off",
      // Reports ref objects that are only handed on to an input (fieldProps in the forms).
      "react-hooks/refs": "off",
      // Plain links are used on purpose where the next page must start fresh (panel, order form, not-found page).
      "@next/next/no-html-link-for-pages": "off",
      "@typescript-eslint/no-unused-vars": ["error", { caughtErrors: "none", varsIgnorePattern: "^_" }],
      "@typescript-eslint/no-unused-expressions": "error",
    },
  },
  // The sample sites and the service worker are plain browser scripts, loaded as they are.
  { files: ["public/**/*.js"], languageOptions: { sourceType: "script" } },
];

export default config;
