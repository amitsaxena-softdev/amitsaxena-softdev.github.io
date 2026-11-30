/**
 * Besides the standard rules, this enforces the design system (docs/DESIGN.md): colours,
 * fonts and font sizes come only from the tokens in src/styles/tokens.css.
 * @type {import('stylelint').Config}
 */
export default {
  extends: ['stylelint-config-standard'],
  rules: {
    // BEM class names: block, block__element, block--modifier.
    'selector-class-pattern': [
      '^[a-z][a-z0-9]*(?:-[a-z0-9]+)*(?:__[a-z0-9]+(?:-[a-z0-9]+)*)?(?:--[a-z0-9]+(?:-[a-z0-9]+)*)?$',
      { message: 'Use a BEM class name such as block__element--modifier' },
    ],
    // Allows the negative step of the type scale, --step--1.
    'custom-property-pattern': '^[a-z][a-z0-9]*(?:-{1,2}[a-z0-9]+)*$',
    // :global() is Astro's way to style an element outside the component.
    'selector-pseudo-class-no-unknown': [true, { ignorePseudoClasses: ['global'] }],
    'color-no-hex': [true, { message: 'Use a colour token from src/styles/tokens.css' }],
    'color-named': ['never', { message: 'Use a colour token from src/styles/tokens.css' }],
    'declaration-property-value-allowed-list': [
      {
        'font-family': ['/^var\\(--font-/', 'inherit'],
        'font-size': ['/^var\\(--step-/', 'inherit', '/^\\d*\\.?\\d+em$/'],
      },
      { message: 'Use the font and type-scale tokens from src/styles/tokens.css' },
    ],
  },
  overrides: [
    {
      files: ['**/*.astro'],
      customSyntax: 'postcss-html',
    },
    {
      // The tokens file is where the raw values live.
      files: ['src/styles/tokens.css'],
      rules: {
        'color-no-hex': null,
        'declaration-property-value-allowed-list': null,
      },
    },
  ],
};
