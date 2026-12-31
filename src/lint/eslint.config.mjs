import js from '@eslint/js';
import eslintConfigPrettier from 'eslint-config-prettier';
import importX from 'eslint-plugin-import-x';
import promise from 'eslint-plugin-promise';
import sonarjs from 'eslint-plugin-sonarjs';
import unicorn from 'eslint-plugin-unicorn';
import vue from 'eslint-plugin-vue';
import globals from 'globals';
import tseslint from 'typescript-eslint';

import noInlinePx from './eslint-rules/no-inline-px.mjs';

export default tseslint.config(
  {
    ignores: [
      '**/dist/**',
      '**/out/**',
      '**/coverage/**',
      '**/node_modules/**',
      '**/*.d.ts',
      '**/docs/agents/**',
      '**/docs/agents.custom/**',
      '**/.turbo/**',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.strict,
  ...tseslint.configs.stylistic,
  ...vue.configs['flat/recommended'],
  {
    languageOptions: {
      globals: { ...globals.node, ...globals.browser },
      parserOptions: {
        parser: tseslint.parser,
        extraFileExtensions: ['.vue'],
        sourceType: 'module',
        tsconfigRootDir: process.cwd(),
      },
    },
    plugins: {
      'import-x': importX,
      promise,
      sonarjs,
      unicorn,
      uilo: {
        rules: {
          'no-inline-px': noInlinePx,
        },
      },
    },
    rules: {
      'no-console': ['error', { allow: ['warn', 'error', 'info'] }],
      eqeqeq: ['error', 'always'],
      'no-var': 'error',
      'prefer-const': 'error',
      'no-implicit-coercion': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      'import-x/order': [
        'warn',
        {
          groups: ['builtin', 'external', 'internal', 'parent', 'sibling', 'index', 'type'],
          'newlines-between': 'always',
          alphabetize: { order: 'asc' },
        },
      ],
      'promise/always-return': 'warn',
      'promise/no-return-wrap': 'error',
      complexity: ['error', 12],
      'max-depth': ['error', 3],
      'max-nested-callbacks': ['error', 3],
      'max-params': ['error', 4],
      'max-statements': ['error', 25],
      'max-lines-per-function': ['error', { max: 80, skipBlankLines: true, skipComments: true }],
      'sonarjs/cognitive-complexity': ['error', 15],
      'sonarjs/no-identical-functions': ['error', 3],
      'sonarjs/no-duplicate-string': ['warn', { threshold: 3 }],
      'vue/multi-word-component-names': 'error',
      'vue/component-name-in-template-casing': ['error', 'PascalCase'],
      'vue/block-order': ['warn', { order: ['script', 'template', 'style'] }],
      'vue/define-macros-order': 'warn',
      'vue/no-mutating-props': 'error',
      // 可选 props 默认就是 undefined，不强制补默认值（类型写在 SFC 后规则可解析，故关闭）。
      'vue/require-default-prop': 'off',
      'vue/require-explicit-emits': 'error',
      'vue/return-in-emits-validator': 'error',
      'vue/no-v-html': 'error',
      'vue/no-async-in-computed-properties': 'error',
      'vue/no-template-shadow': 'error',
    },
  },
  {
    files: ['**/*.module.ts'],
    rules: {
      '@typescript-eslint/no-extraneous-class': 'off',
    },
  },
  {
    files: ['**/*.controller.ts'],
    rules: {
      '@typescript-eslint/consistent-type-imports': 'off',
    },
  },
  {
    files: ['**/*.vue'],
    rules: {
      'unicorn/filename-case': ['error', { cases: { pascalCase: true } }],
      'uilo/no-inline-px': 'error',
    },
  },
  {
    files: ['**/pages/**/*.vue'],
    rules: {
      'max-lines': ['error', { max: 200, skipBlankLines: true, skipComments: true }],
    },
  },
  {
    files: [
      '**/*.config.{js,mjs,ts}',
      '**/scripts/**/*.{js,mjs,ts}',
      '**/*.spec.ts',
      '**/*.test.ts',
    ],
    rules: {
      'no-console': 'off',
      'import-x/order': 'off',
      '@typescript-eslint/no-non-null-assertion': 'off',
      complexity: 'off',
      'max-statements': 'off',
      'max-lines-per-function': 'off',
      'sonarjs/no-duplicate-string': 'off',
    },
  },
  eslintConfigPrettier,
);

/**
 * 展示组件纯净性规则段。UI 组件包通过 `@uilo/config/lint/eslint/ui`
 * （base + 本段）接入，避免各包重复维护规则。
 */
export const pureDisplay = {
  rules: {
    'no-restricted-imports': [
      'error',
      {
        patterns: [
          {
            group: ['@uilo/sdk', '@uilo/bridge', '@uilo/tracker', '@uilo/api-client'],
            message: '展示组件不得依赖平台运行时；数据经 props 传入。',
          },
          {
            group: ['axios', 'ky', 'ofetch', 'got', 'node-fetch'],
            message: '展示组件不得直接发起 HTTP 请求。',
          },
        ],
      },
    ],
    'no-restricted-globals': ['error', 'fetch', 'XMLHttpRequest'],
  },
};
