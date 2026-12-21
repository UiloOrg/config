import { defineUiloConfig } from '@uilo/config/docs';
import { cli } from './src/rules/config.mjs';

export default defineUiloConfig({
  rules: cli,
  docs: {
    package: {
      title: { 'zh-CN': '工程配置入口', 'en-US': 'Project Config' },
      summary: {
        'zh-CN': '统一提供构建、测试、代码检查、tsconfig、规则域与组合能力等项目配置。',
        'en-US':
          'Unified project configuration for build, test, linting, tsconfig, rule domains and composition.',
      },
      whenToUse: {
        'zh-CN': '新增或调整 Uilo 项目的工具链与共享配置时使用。',
        'en-US':
          'Use when adding or changing toolchain and shared configuration for a Uilo project.',
      },
      kind: 'library',
      name: '@uilo/config',
      slug: 'config',
      siteId: 'cli',
      sitePath: 'packages/config',
      category: { 'zh-CN': '工程配置', 'en-US': 'Project Config' },
    },
  },
});
