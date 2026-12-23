import type en from './en.json';

type NestedKeyOf<T> = T extends object
  ? {
      [K in keyof T & string]: T[K] extends object
        ? `${K}.${NestedKeyOf<T[K]>}`
        : K;
    }[keyof T & string]
  : never;

export type TranslationKey = NestedKeyOf<typeof en>;
export type TranslationParams = Record<string, string | number>;
export type TranslateFn = (
  key: TranslationKey,
  params?: TranslationParams,
) => string;
