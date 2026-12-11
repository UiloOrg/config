const CSS_PROPERTIES = new Set([
  'width',
  'height',
  'minWidth',
  'maxWidth',
  'minHeight',
  'maxHeight',
  'inset',
  'top',
  'right',
  'bottom',
  'left',
  'padding',
  'paddingTop',
  'paddingRight',
  'paddingBottom',
  'paddingLeft',
  'paddingInline',
  'paddingBlock',
  'margin',
  'marginTop',
  'marginRight',
  'marginBottom',
  'marginLeft',
  'marginInline',
  'marginBlock',
  'gap',
  'rowGap',
  'columnGap',
  'fontSize',
  'lineHeight',
  'letterSpacing',
  'borderRadius',
  'borderWidth',
  'border',
  'borderTop',
  'borderRight',
  'borderBottom',
  'borderLeft',
  'outlineWidth',
  'outlineOffset',
  'flexBasis',
  'gridTemplateColumns',
  'gridTemplateRows',
  'gridAutoRows',
  'backgroundSize',
  'backgroundPosition',
  'transform',
  'translate',
]);

const keyName = (key) => {
  if (key?.type === 'Identifier') return key.name;
  if (key?.type === 'Literal') return String(key.value);
  return '';
};

const isCssProperty = (name) =>
  CSS_PROPERTIES.has(name) ||
  CSS_PROPERTIES.has(name.replace(/-([a-z])/g, (_, char) => char.toUpperCase()));

const hasNonZeroPx = (value) =>
  [...value.matchAll(/-?\d+(?:\.\d+)?px/g)].some((match) => Number.parseFloat(match[0]) !== 0);

const isPxLiteral = (node) =>
  node?.type === 'Literal' &&
  typeof node.value === 'string' &&
  hasNonZeroPx(node.value) &&
  !node.value.includes('var(');

const isInsidePropsDefaults = (node) => {
  let current = node.parent;
  while (current) {
    if (
      current.type === 'CallExpression' &&
      current.callee?.type === 'Identifier' &&
      (current.callee.name === 'withDefaults' || current.callee.name === 'defineProps')
    ) {
      return true;
    }
    current = current.parent;
  }
  return false;
};

const isPxTemplate = (node) =>
  node?.type === 'TemplateLiteral' && node.quasis.some((quasi) => hasNonZeroPx(quasi.value.raw));

export default {
  meta: {
    type: 'problem',
    docs: {
      description: '禁止在内联样式中写死 px，改用 @uilo/kit-unit 的 px() 或设计 token',
    },
    schema: [],
    messages: {
      noInlinePx: '内联样式禁止写死 px；请使用 @uilo/kit-unit 的 px() 或 --uilo-* token。',
    },
  },
  create(context) {
    let styleAttributeDepth = 0;
    const reported = new Set();

    const report = (node) => {
      if (reported.has(node)) return;
      reported.add(node);
      context.report({ node, messageId: 'noInlinePx' });
    };

    const checkValue = (node) => {
      if (isPxLiteral(node) || isPxTemplate(node)) report(node);
    };

    const templateVisitors = {
      VAttribute(node) {
        const name = node.directive ? node.key.argument?.name : node.key.name;
        if (name !== 'style') return;
        if (!node.directive && hasNonZeroPx(node.value?.value ?? '')) report(node.value);
        if (node.directive) styleAttributeDepth += 1;
      },
      'VAttribute:exit'(node) {
        const name = node.directive ? node.key.argument?.name : node.key.name;
        if (node.directive && name === 'style') styleAttributeDepth -= 1;
      },
      Literal(node) {
        if (styleAttributeDepth > 0) checkValue(node);
      },
      TemplateLiteral(node) {
        if (styleAttributeDepth > 0) checkValue(node);
      },
    };

    const scriptVisitors = {
      Property(node) {
        const name = keyName(node.key);
        if (!isCssProperty(name)) return;
        if (isInsidePropsDefaults(node)) return;
        checkValue(node.value);
      },
    };

    const services = context.sourceCode.parserServices;
    if (services?.defineTemplateBodyVisitor) {
      return services.defineTemplateBodyVisitor(templateVisitors, scriptVisitors);
    }
    return scriptVisitors;
  },
};
