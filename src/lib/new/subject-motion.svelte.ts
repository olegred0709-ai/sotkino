const key = 'sotkino:subject-motion';

function readPreference(): boolean {
  try {
    return localStorage.getItem(key) === 'paused';
  } catch {
    return false;
  }
}

export const subjectMotion = $state({ paused: readPreference() });

export function toggleSubjectMotion(): void {
  subjectMotion.paused = !subjectMotion.paused;
  try {
    localStorage.setItem(key, subjectMotion.paused ? 'paused' : 'playing');
  } catch {
    // The preference still applies for the current session.
  }
}
