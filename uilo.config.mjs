import { defineUiloConfig } from '@uilo/config/docs';

export default defineUiloConfig({
  docs: {
    package: {
      kind: 'library',
      name: '@uilo/config',
      slug: 'config',
      siteId: 'cli',
      sitePath: 'packages/config',
      category: { 'zh-CN': '工具', 'en-US': 'Tools' },
    },
  },
});
