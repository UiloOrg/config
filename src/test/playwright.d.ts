export interface E2EConfigOptions {
  /** 预览服务端口。 */
  port?: number;
  /** 启动测试构建与预览服务的超时时间（秒）。 */
  webServerTimeout?: number;
  /** 透传给 Playwright 配置的其它字段。 */
  [key: string]: unknown;
}

/**
 * 生成 Playwright E2E 测试配置。
 * @en Build Playwright E2E config.
 * @param options E2E 配置选项。 @paramEn options E2E options.
 */
export declare function defineE2EConfig(options?: E2EConfigOptions): Record<string, unknown>;
