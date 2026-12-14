import { useMemo } from 'react';
import { useTheme } from '../theme/ThemeProvider';
import { en, Language, StringKey, vi } from './strings';
import { ptBR } from './pt-BR';

export type { Language, StringKey } from './strings';
export { LANGUAGES } from './strings';

const TABLES: Record<Language, Record<StringKey, string>> = { vi, en, 'pt-BR': ptBR };

export type Translate = (key: StringKey, vars?: Record<string, string | number>) => string;

export function makeT(lang: Language): Translate {
  const table = TABLES[lang] ?? ptBR;
  return (key, vars) => {
    let s = table[key] ?? ptBR[key] ?? key;
    if (vars) for (const k of Object.keys(vars)) s = s.split(`{${k}}`).join(String(vars[k]));
    return s;
  };
}

// Dùng trong màn hình: const t = useT(); t('home.seeAll')
export function useT(): Translate {
  const { theme } = useTheme();
  return useMemo(() => makeT(theme.language), [theme.language]);
}
