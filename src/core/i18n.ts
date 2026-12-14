import type { Language } from './types';

export function t(lang: Language, ru: string, en: string): string {
  return lang === 'ru' ? ru : en;
}

export function formatTvTime(
  date: Date,
  timeFormat: '24h' | '12h',
  showSeconds: boolean,
  language: Language
): string {
  return date.toLocaleTimeString(language === 'ru' ? 'ru-RU' : 'en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: showSeconds ? '2-digit' : undefined,
    hour12: timeFormat === '12h',
  });
}

export function formatTvDate(
  date: Date,
  dateFormat: 'long' | 'short',
  language: Language
): string {
  if (dateFormat === 'short') {
    return date.toLocaleDateString(language === 'ru' ? 'ru-RU' : 'en-US', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  }
  return date.toLocaleDateString(language === 'ru' ? 'ru-RU' : 'en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}
