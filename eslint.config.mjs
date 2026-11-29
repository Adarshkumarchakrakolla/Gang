import expoConfig from 'eslint-config-expo/flat.js';

export default [
  {
    ignores: ['node_modules/**', '.expo/**', 'dist/**', 'assets/**', 'design_references/**', 'project docs/**'],
  },
  ...expoConfig,
];
