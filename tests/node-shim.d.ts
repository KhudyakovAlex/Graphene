declare module "node:fs" {
  export function readFileSync(path: string, encoding: "utf8"): string;
  export function readdirSync(path: string): string[];
  export function existsSync(path: string): boolean;
  export function statSync(path: string): { isDirectory(): boolean; isFile(): boolean };
  export function realpathSync(path: string): string;
}

declare module "node:path" {
  export function resolve(...paths: string[]): string;
  export function relative(from: string, to: string): string;
  export function isAbsolute(path: string): boolean;
  export const sep: string;
}

declare module "node:child_process" {
  export function execSync(
    command: string,
    options: { cwd: string; encoding: "utf8"; stdio: "pipe" },
  ): string;
}
