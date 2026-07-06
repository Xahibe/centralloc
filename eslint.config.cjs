/**
 * Minimal ESLint flat config for this Next.js + TypeScript project.
 * Adjust rules/plugins as needed. This prevents interactive setup prompts.
 */

module.exports = {
  root: true,
  env: {
    browser: true,
    node: true,
    es2021: true,
  },
  parser: '@typescript-eslint/parser',
  plugins: ['@typescript-eslint'],
  extends: ['eslint:recommended', 'plugin:@typescript-eslint/recommended', 'next/core-web-vitals'],
  rules: {},
};
