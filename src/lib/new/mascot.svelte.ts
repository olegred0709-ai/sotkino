const KEY = 'sotkino:mascot';

const stored = typeof localStorage !== 'undefined' ? localStorage.getItem(KEY) : null;

/** Настройка поддерживающих сообщений персонажа. По умолчанию включены. */
export const mascot = $state({ enabled: stored !== 'off' });

export function setMascot(enabled: boolean): void {
  mascot.enabled = enabled;
  try {
    localStorage.setItem(KEY, enabled ? 'on' : 'off');
  } catch {
    /* приватный режим — просто живём без сохранения */
  }
}
