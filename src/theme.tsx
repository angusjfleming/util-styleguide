import { useEffect, useState } from 'react';

export type Theme = 'system' | 'light' | 'dark';

interface ThemePickerProps {
  /** Where the choice is kept, such as 'my-util.theme'. Each util needs its own, because GitHub Pages sites share storage. */
  storageKey: string;
}

/** The menu that switches between light and dark. */
export function ThemePicker({ storageKey }: ThemePickerProps) {
  const [theme, setTheme] = useState<Theme>(() => readTheme(storageKey));

  useEffect(() => {
    if (theme === 'system') {
      delete document.documentElement.dataset.theme;
    } else {
      document.documentElement.dataset.theme = theme;
    }
    try {
      localStorage.setItem(storageKey, theme);
    } catch {
      // Storage can be turned off. The choice still applies until the page closes.
    }
  }, [storageKey, theme]);

  return (
    <select aria-label="Theme" value={theme} onChange={(event) => setTheme(event.target.value as Theme)}>
      <option value="system">Match system</option>
      <option value="light">Light</option>
      <option value="dark">Dark</option>
    </select>
  );
}

function readTheme(storageKey: string): Theme {
  try {
    const saved = localStorage.getItem(storageKey);
    return saved === 'light' || saved === 'dark' ? saved : 'system';
  } catch {
    return 'system';
  }
}
