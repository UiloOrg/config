export interface RulesConfig {
  always: string[];
  resident: string[];
}

export declare const root: RulesConfig;
export declare const component: RulesConfig;
export declare const functions: RulesConfig;
export declare const cli: RulesConfig;
export declare const hub: RulesConfig;
export declare const shell: RulesConfig;
export declare const platform: RulesConfig;
export declare const aggregator: RulesConfig;
export declare const domains: Record<string, RulesConfig>;

export declare function defineRulesConfig<T extends RulesConfig>(config: T): T;
export declare function resolveDomain(rel: string): string | null;
