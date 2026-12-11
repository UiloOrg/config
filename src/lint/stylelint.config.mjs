import declarationStrictValue from 'stylelint-declaration-strict-value';
import order from 'stylelint-order';

import containerConstraints from './stylelint-rules/container-constraints.mjs';

export default {
  extends: ['stylelint-config-standard'],
  plugins: [declarationStrictValue, ...order, containerConstraints],
  ignoreFiles: ['**/dist/**', '**/out/**', '**/coverage/**', '**/node_modules/**'],
  rules: {
    'uilo/container-constraints': true,
    'selector-pseudo-class-no-unknown': [
      true,
      { ignorePseudoClasses: ['deep', 'slotted', 'global'] },
    ],
    'declaration-no-important': true,
    'selector-max-specificity': '0,3,0',
    'max-nesting-depth': 2,
    'no-descending-specificity': null,
    'media-feature-name-value-allowed-list': {
      'min-width': ['640px', '768px', '1024px', '1280px', '1536px'],
    },
    'declaration-property-value-disallowed-list': {
      '/^(background|background-image)$/': ['/gradient\\(/'],
      '/^(-webkit-)?backdrop-filter$/': ['/.*/'],
      '/^z-index$/': ['/^([3-9]|\\d{2,})/'],
      '/^(width|height|min-width|max-width|min-height|max-height|flex-basis)$/': ['/\\d+px/'],
    },
    'selector-class-pattern': [
      '^[a-z][a-z0-9]*(-[a-z0-9]+)*(__[a-z0-9]+(-[a-z0-9]+)*)?(--[a-z0-9]+(-[a-z0-9]+)*)?$',
      {
        message: 'class 使用 BEM：block__element--modifier（小写 kebab-case）',
      },
    ],
    'scale-unlimited/declaration-strict-value': [
      [
        '/color/',
        'font-family',
        'font-size',
        'font-weight',
        'line-height',
        'padding',
        'margin',
        'gap',
        'border',
        'border-width',
        '/^border-(top|right|bottom|left)$/',
        'outline-offset',
        'border-radius',
        'box-shadow',
      ],
      {
        ignoreValues: [
          '0',
          '100%',
          '3ch',
          '7ch',
          'auto',
          'inherit',
          'none',
          'solid',
          'dashed',
          'dotted',
          'transparent',
          'currentColor',
          'currentcolor',
        ],
        ignoreVariables: true,
      },
    ],
  },
  overrides: [
    {
      files: ['**/*.vue', '**/*.html'],
      customSyntax: 'postcss-html',
    },
    {
      files: ['**/tokens.css'],
      rules: {
        'uilo/container-constraints': null,
        'scale-unlimited/declaration-strict-value': null,
        'lightness-notation': null,
        'hue-degree-notation': null,
        'value-keyword-case': null,
        'color-hex-length': null,
        'color-function-notation': null,
        'alpha-value-notation': null,
        'custom-property-empty-line-before': null,
      },
    },
    {
      files: ['**/*.config.{js,mjs,ts}'],
      rules: {
        'uilo/container-constraints': null,
        'scale-unlimited/declaration-strict-value': null,
      },
    },
  ],
};
