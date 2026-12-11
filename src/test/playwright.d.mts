export interface E2EConfigOptions {
  port?: number;
  webServerTimeout?: number;
  [key: string]: unknown;
}

export declare function defineE2EConfig(options?: E2EConfigOptions): Record<string, unknown>;
