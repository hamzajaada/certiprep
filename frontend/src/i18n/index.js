import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import fr from './locales/fr.json'
import en from './locales/en.json'
import ar from './locales/ar.json'

export const languages = [
  { code: 'fr', label: 'Français', short: 'FR', dir: 'ltr', locale: 'fr-FR' },
  { code: 'en', label: 'English', short: 'EN', dir: 'ltr', locale: 'en-GB' },
  { code: 'ar', label: 'العربية', short: 'ع', dir: 'rtl', locale: 'ar-MA' },
]

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: { fr: { translation: fr }, en: { translation: en }, ar: { translation: ar } },
    fallbackLng: 'fr',
    supportedLngs: languages.map((l) => l.code),
    nonExplicitSupportedLngs: true,
    interpolation: { escapeValue: false },
    // Langue choisie gardée dans le localStorage ; sinon celle du navigateur
    detection: { order: ['localStorage', 'navigator'], lookupLocalStorage: 'certiprep_lang', caches: ['localStorage'] },
  })

// Met à jour <html lang="..." dir="..."> : l'arabe s'affiche de droite à gauche
function applyDocumentLanguage(lng) {
  const lang = languages.find((l) => lng?.startsWith(l.code)) ?? languages[0]
  document.documentElement.lang = lang.code
  document.documentElement.dir = lang.dir
}
applyDocumentLanguage(i18n.language)
i18n.on('languageChanged', applyDocumentLanguage)

export const currentLocale = () => (languages.find((l) => i18n.language?.startsWith(l.code)) ?? languages[0]).locale

export default i18n
