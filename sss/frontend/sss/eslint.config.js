import js from '@eslint/js';
import vue from 'eslint-plugin-vue';
import globals from 'globals';
import prettier from 'eslint-config-prettier';
import unicorn from 'eslint-plugin-unicorn';

export default [
  {
    ignores: ['dist/**', 'coverage/**', 'node_modules/**'],
  },

  js.configs.recommended,
  ...vue.configs['flat/recommended'],

  prettier,

  {
    files: ['**/*.{js,mjs,cjs,vue}'],

    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.browser,
        ...globals.node,
        $: 'readonly',
        jQuery: 'readonly',
        moment: 'readonly',
      },
    },
    rules: {
      // Modern JavaScript
      'no-var': 'error',
      'prefer-const': 'error',
      'prefer-template': 'error',
      'prefer-arrow-callback': 'error',
      'object-shorthand': 'error',
      'prefer-rest-params': 'error',
      'prefer-spread': 'error',
      'prefer-object-spread': 'error',
      'prefer-exponentiation-operator': 'error',
      'prefer-numeric-literals': 'error',
      'prefer-destructuring': 'error',
      'no-useless-computed-key': 'error',
      'no-useless-concat': 'error',
      'no-useless-rename': 'error',
      'no-useless-return': 'error',

      // Strict correctness
      eqeqeq: ['error', 'always'],
      curly: ['error', 'all'],
      'no-implicit-coercion': 'error',
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
      'no-extend-native': 'error',
      'no-param-reassign': 'error',
      'no-shadow': 'error',
      'no-warning-comments': 'off',

      // Modern async patterns
      'no-return-await': 'off',
      'require-await': 'error',

      // Unicorn
      'unicorn/prefer-node-protocol': 'error',
      'unicorn/prefer-at': 'error',
      'unicorn/prefer-array-find': 'error',
      'unicorn/prefer-array-flat': 'error',
      'unicorn/prefer-array-flat-map': 'error',
      'unicorn/prefer-includes': 'error',
      'unicorn/prefer-string-starts-ends-with': 'error',
      'unicorn/prefer-optional-catch-binding': 'error',
      'unicorn/prefer-type-error': 'error',

      camelcase: [
        'error',
        {
          properties: 'never',
        },
      ],
      'no-unused-vars': [
        'warn',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
        },
      ],

      // Console logging
      'no-console': 'off',

      'no-empty': 'warn',
      'no-prototype-builtins': 'warn',
      'no-useless-assignment': 'warn',

      // Vue
      'vue/multi-word-component-names': 'off',

      // Keep useful checks
      'vue/no-unused-components': 'warn',

      'vue/no-unused-properties': [
        'warn',
        {
          groups: ['props', 'data', 'computed'], // TODO: Add methods later and throughly review usage
        },
      ],
    },
    plugins: {
      unicorn,
    },
  },
];
