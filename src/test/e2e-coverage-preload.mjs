import { registerHooks } from 'node:module';

const fixtureUrl = new URL('./e2e-coverage-fixture.mjs', import.meta.url).href;
const E2E_SPEC = /[\\/]tests[\\/]e2e[\\/]/;

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier !== '@playwright/test') return nextResolve(specifier, context);
    if (!context.parentURL || !E2E_SPEC.test(context.parentURL)) {
      return nextResolve(specifier, context);
    }
    const base = nextResolve(specifier, context);
    const source = [
      `import * as pw from ${JSON.stringify(base.url)};`,
      `import { e2eCoverageFixture } from ${JSON.stringify(fixtureUrl)};`,
      'const test = pw.test.extend({ _uiloE2ECoverage: [e2eCoverageFixture, { auto: true }] });',
      'const expect = pw.expect;',
      `export * from ${JSON.stringify(base.url)};`,
      'export { test, expect };',
    ].join('\n');
    return {
      url: `data:text/javascript,${encodeURIComponent(source)}`,
      shortCircuit: true,
    };
  },
});
