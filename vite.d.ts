import type { Plugin } from 'vite';

/** Stops the finished page from sending anything anywhere. */
export function contentSecurityPolicy(options?: { singleFile?: boolean }): Plugin;
