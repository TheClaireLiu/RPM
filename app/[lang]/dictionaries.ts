// import 'server-only'
import type { TranslationTree } from '@/constants/locales';
 
const dictionaries: Record<string, () => Promise<TranslationTree>> = {
  en: () => import('@/dictionaries/en.json').then((module) => module.default),
  zh: () => import('@/dictionaries/zh.json').then((module) => module.default),
}
 
export const getDictionary = async (locale:string) => dictionaries[locale]();