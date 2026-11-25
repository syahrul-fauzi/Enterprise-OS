import baseConfig from "@repo/config-eslint/base";
import globals from "globals";

const workspaceFabricConfig = [
  ...baseConfig,
  {
    languageOptions: {
      globals: {
        ...globals.node,
        ...baseConfig[0].languageOptions?.globals
      }
    },
    rules: {
      "@typescript-eslint/no-explicit-any": "warn",
      "@typescript-eslint/no-unused-vars": ["warn", { "argsIgnorePattern": "^_" }]
    }
  }
];

export default workspaceFabricConfig;