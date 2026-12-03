import { en } from './en';
import { es } from './es';
import changelogEn from '../documentation/changelog.en.md';
import changelogEs from '../documentation/changelog.es.md';

import { moment } from 'obsidian';

export function getLocale(): string {
    return moment.locale() || 'en';
}

export function getChangelog(): string {
    return getLocale() === 'es' ? changelogEs : changelogEn;
}

export function t(key: keyof typeof en, ...args: string[]): string {
    const locale = getLocale();

    let translation = key as string;

    if (locale === 'es') {
        translation = es[key] || en[key] || key;
    } else {
        translation = en[key] || key;
    }

    args.forEach((arg, index) => {
        translation = translation.replace(`{${index}}`, arg);
    });
    return translation;
}
