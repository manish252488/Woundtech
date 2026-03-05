/** @type {import('@commitlint/types').UserConfig} */
export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'type-enum': [2, 'always', ['feature', 'fix', 'patch']],
    'type-case': [2, 'always', 'lower-case'],
    'header-max-length': [2, 'always', 100],
  },
};
