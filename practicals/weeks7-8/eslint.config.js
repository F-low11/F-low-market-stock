const js = require('@eslint/js');
const globals = require('globals');

module.exports = [
  js.configs.recommended,
  { rules: { "no-unused-vars": ["error", { argsIgnorePattern: "^_" }] } },
  { languageOptions: { globals: globals.node, sourceType: 'commonjs' } },
  { files: ['public/**/*.js'], languageOptions: { globals: globals.browser, sourceType: 'script' } },
];
