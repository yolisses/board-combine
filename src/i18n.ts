import english from '../locales/en.json' with { type: 'json' };
import simplifiedChinese from '../locales/zh-Hans.json' with { type: 'json' };

const NAMESPACE = 'yolisses.board-combine';
const translations = {
	'en': english,
	'zh-Hans': simplifiedChinese,
};

export type TranslationKey = keyof typeof english;

export function initializeI18n(): void {
	if (!eda.sys_I18n.importMultilingualNamespace(NAMESPACE, translations)) {
		throw new Error('Could not load Board Combine translations.');
	}
}

export function t(
	key: TranslationKey,
	...args: Array<number | string>
): string {
	return eda.sys_I18n.text(key, NAMESPACE, undefined, ...args);
}
