export interface TranslationItem {
    en: string;
    ro: string;
}
export declare const i18n: Record<string, TranslationItem>;
export declare const Translate: (key: string, locale: string) => string;
