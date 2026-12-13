import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // Server Components render once per request on the server, so reading the clock
    // (Date.now / new Date) there is intended and cannot cause re-render cascades.
    files: ["src/app/**/page.tsx"],
    rules: { "react-hooks/purity": "off", "react-hooks/immutability": "off" },
  },
  {
    // Page images and diagrams come from private storage via signed or auth-protected URLs;
    // next/image optimisation would need those origins whitelisted and adds cost on Vercel.
    rules: { "@next/next/no-img-element": "off" },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", "scaffold/**", "worker/**"]),
]);

export default eslintConfig;
