import { createI18n } from 'vue-i18n'
import { enUS, fr as frDateLocale } from 'date-fns/locale'

import en from './en.json'
import fr from './fr.json'

// Picked once from the browser language, there is no language switcher.
export const locale = navigator.language.startsWith('fr') ? 'fr' : 'en'

export const dateLocale = locale === 'fr' ? frDateLocale : enUS

export const i18n = createI18n<[typeof en], 'en' | 'fr'>({
	legacy: false,
	locale,
	fallbackLocale: 'en',
	messages: { en, fr },
})
