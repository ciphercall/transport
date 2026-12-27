module.exports = {
  root: true,
  env: {
    browser: true,
    es2022: true,
    node: true,
  },
  parserOptions: {
    ecmaVersion: "latest",
    sourceType: "module",
    ecmaFeatures: { jsx: true },
  },
  plugins: ["react-hooks", "react-refresh"],
  ignorePatterns: ["dist", ".audit-*", "src/assets/scss/app.css"],
  rules: {
    "no-undef": "warn",
    "no-dupe-keys": "warn",
    "no-empty": "warn",
    "no-empty-pattern": "warn",
    "use-isnan": "warn",
    "valid-typeof": "warn",
    "react-hooks/rules-of-hooks": "warn",
    "react-hooks/exhaustive-deps": "warn",
    "react-refresh/only-export-components": "off",
  },
};
