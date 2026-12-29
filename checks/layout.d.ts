import type { Page } from '@playwright/test';

export function findMisaligned(page: Page, tolerance?: number): Promise<string[]>;
export function saveScreen(page: Page, name: string): Promise<void>;
