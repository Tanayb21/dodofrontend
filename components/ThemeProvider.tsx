'use client';
import { useEffect, useState } from 'react';
import { getPublicSettings } from '@/services/api';

/**
 * ThemeProvider fetches theme colors from the backend settings
 * and applies them as CSS custom properties on the root element.
 * This allows the admin to change colors via hex codes in the admin panel,
 * and the entire website instantly updates.
 */
export default function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    getPublicSettings()
      .then((res) => {
        const s = res.data;
        const root = document.documentElement;

        if (s.theme_primary)       root.style.setProperty('--brand', s.theme_primary);
        if (s.theme_primary_dark)  root.style.setProperty('--brand-dark', s.theme_primary_dark);
        if (s.theme_primary_light) root.style.setProperty('--brand-light', s.theme_primary_light);
        if (s.theme_accent)        root.style.setProperty('--brand-accent', s.theme_accent);
        if (s.theme_text)          root.style.setProperty('--text-primary', s.theme_text);
        if (s.theme_bg)            root.style.setProperty('--surface', s.theme_bg);

        // Also generate Tailwind-compatible CSS variables for inline usage
        if (s.theme_primary) {
          root.style.setProperty('--tw-brand', s.theme_primary);
        }
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  // Render immediately, no blocking — CSS vars just enhance
  return <>{children}</>;
}
