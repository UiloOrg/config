export interface RulesConfig {
  always: string[];
  resident: string[];
}

export interface ArrayOp<T = unknown> {
  readonly $op: true;
  readonly values?: T[];
}

export interface ArrayPatch<T = unknown> {
  readonly $arrayPatch: true;
  operations: ArrayOp<T>[];
}

export interface ValuePatch<T = unknown> {
  readonly $valuePatch: true;
  value: T;
}

export interface ObjectPatch<T = unknown> {
  readonly $objectPatch: true;
  keys: (keyof T | string)[];
}

export interface Customize<T = unknown> {
  readonly $customize: true;
  recipe: (current: T) => T;
}

export type Patch<T> =
  | T
  | Partial<T>
  | ArrayOp<T>
  | ArrayPatch<T>
  | ValuePatch<T>
  | ObjectPatch<T>
  | Customize<T>
  | ((current: T) => T);

export declare function defineConfig<T>(config: T): T;
export declare function composeConfig<T>(base: T, ...patches: Patch<T>[]): T;

export declare function append<T>(...values: T[]): ArrayOp<T>;
export declare function prepend<T>(...values: T[]): ArrayOp<T>;
export declare function replace<T>(...values: T[]): ArrayOp<T>;
export declare function remove<T>(...values: T[]): ArrayOp<T>;
export declare function removeBy<T>(key: keyof T, value: unknown): ArrayOp<T>;
export declare function filter<T>(predicate: (value: T) => boolean): ArrayOp<T>;
export declare function map<T>(transform: (value: T) => T): ArrayOp<T>;
export declare function unique<T>(): ArrayOp<T>;
export declare function ops<T>(...operations: ArrayOp<T>[]): ArrayPatch<T>;
export declare function replaceValue<T>(value: T): ValuePatch<T>;
export declare function removeKey<T>(...keys: (keyof T | string)[]): ObjectPatch<T>;
export declare function customize<T>(recipe: (current: T) => T): Customize<T>;
