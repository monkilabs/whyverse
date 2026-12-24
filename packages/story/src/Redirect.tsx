'use client';

import { useEffect } from 'react';
import { routing } from './routing';

/** The page without a language. It sends each visitor on to theirs. */
export function ToLanguage() {
  useEffect(() => {
    const wanted = navigator.languages.map((tag) => tag.slice(0, 2)).find((tag) => (routing.locales as readonly string[]).includes(tag));
    location.replace(`./${wanted ?? routing.defaultLocale}/`);
  }, []);
  return (
    <main className="not-found">
      <p><a href="./en/" lang="en">English</a></p>
      <p><a href="./cs/" lang="cs">Čeština</a></p>
    </main>
  );
}
