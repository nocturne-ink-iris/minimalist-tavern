import { en } from './locales/en.js';

const locales = { en };
const numberLocales = {
  en: 'en-US',
  ru: 'ru-RU'
};

let currentLang = 'en';

/**
 * Looks up a translation string by dot-separated key and fills `{name}` placeholders.
 */
export function t(key, params = {}) {
  const parts = key.split('.');
  let result = locales[currentLang];

  for (const part of parts) {
    result = result?.[part];
  }

  if (typeof result !== 'string') {
    return key;
  }

  return result.replace(/\{(\w+)\}/g, (_, name) => (
    name in params ? String(params[name]) : `{${name}}`
  ));
}

export function getNumberLocale() {
  return numberLocales[currentLang] || 'en-US';
}

export function applyTranslations() {
  document.documentElement.lang = currentLang;

  for (const el of document.querySelectorAll('[data-i18n]')) {
    el.textContent = t(el.dataset.i18n);
  }

  for (const el of document.querySelectorAll('[data-i18n-title]')) {
    el.title = t(el.dataset.i18nTitle);
  }
}
