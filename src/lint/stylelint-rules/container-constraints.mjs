import stylelint from 'stylelint';

const ruleName = 'uilo/container-constraints';

const messages = stylelint.utils.ruleMessages(ruleName, {
  unlabeled: '@container 必须使用命名容器：@container <name> (<condition>)',
  breakpoint: (value) => `@container 断点 ${value} 不在白名单（320/480/640/768）`,
});

const NAMED = /^([A-Za-z][A-Za-z0-9-]*)\s*\(([\s\S]*)\)$/;
const ALLOWED = new Set([320, 480, 640, 768]);

const checkAtRule = (atRule, result) => {
  const match = NAMED.exec(atRule.params.trim());
  if (!match) {
    stylelint.utils.report({ result, ruleName, message: messages.unlabeled, node: atRule });
    return;
  }
  for (const [, value] of match[2].matchAll(/(\d+(?:\.\d+)?)px/g)) {
    if (ALLOWED.has(Number(value))) continue;
    stylelint.utils.report({
      result,
      ruleName,
      message: messages.breakpoint(`${value}px`),
      node: atRule,
    });
  }
};

const rule = (primary) => (root, result) => {
  const validOptions = stylelint.utils.validateOptions(result, ruleName, { actual: primary });
  if (!validOptions) return;
  root.walkAtRules('container', (atRule) => checkAtRule(atRule, result));
};

export default stylelint.createPlugin(ruleName, rule);
