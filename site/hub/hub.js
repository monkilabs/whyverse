// The visitor's language, unless they chose the other one.
const LANGUAGES = ['en', 'cs'];
const wanted = () =>
  LANGUAGES.find((one) => location.hash === `#${one}`) ??
  navigator.languages.map((tag) => tag.slice(0, 2)).find((tag) => LANGUAGES.includes(tag)) ??
  'en';

function speak() {
  const language = wanted();
  const root = document.body.dataset.root;
  document.documentElement.lang = language;
  for (const link of document.querySelectorAll('[data-home]')) link.href = `${root}#${language}`;
  for (const link of document.querySelectorAll('[data-site]')) {
    const { site, chapter } = link.dataset;
    link.href = `${root}${site}/${language}/${chapter ? `${chapter}/` : ''}`;
  }
  for (const link of document.querySelectorAll('[data-to]')) {
    if (link.dataset.to === language) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }
}
document.documentElement.lang = wanted();
addEventListener('DOMContentLoaded', speak);
addEventListener('hashchange', speak);
