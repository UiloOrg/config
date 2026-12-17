export interface E2EConfigOptions {
  port?: number;
  /** 启动测试构建与预览服务的超时时间（秒）。 */
  webServerTimeout?: number;
  [key: string]: unknown;
}

export declare function defineE2EConfig(options?: E2EConfigOptions): Record<string, unknown>;
