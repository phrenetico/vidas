export type Db = { dialect: "sqlite" | "postgres"; all(q: string, args?: unknown[]): Promise<Record<string, unknown>[]>; run(q: string, args?: unknown[]): Promise<{ id: number; changes: number }>; exec(script: string): Promise<void> };
export function makeDb(url?: string): Db;
