/**
 * Типы образа стикмена. В Duels они лежали в общем пакете и описывались TypeBox —
 * для дизайн-прототипа достаточно TypeScript-типов и базовых значений.
 */

export const STICKMAN_KINDS = [
  'hat',
  'face',
  'outfit',
  'hand',
  'effect',
  'lines',
  'fatality',
] as const;

export type StickmanKind = (typeof STICKMAN_KINDS)[number];

export interface StickmanLook {
  color: string;
  accent: string;
  hat: string;
  face: string;
  outfit: string;
  hand: string;
  effect: string;
  lines: string;
  fatality: string;
}

export const STICKMAN_BASE: Record<StickmanKind, string> = {
  hat: 'none',
  face: 'smile',
  outfit: 'none',
  hand: 'none',
  effect: 'none',
  lines: 'solid',
  fatality: 'none',
};

export const DEFAULT_STICKMAN_COLORS = { color: '#c8f53c', accent: '#ff5c7a' };
