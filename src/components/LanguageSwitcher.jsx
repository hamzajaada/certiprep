import { useTranslation } from 'react-i18next'
import { languages } from '../i18n'

// Sélecteur de langue : FR / EN / ع
export default function LanguageSwitcher({ dark = true }) {
  const { i18n, t } = useTranslation()
  const current = i18n.resolvedLanguage
  return (
    <div role="group" aria-label={t('common.language')} className={`inline-flex overflow-hidden rounded-md text-xs font-semibold ring-1 ${dark ? 'ring-white/20' : 'ring-slate-300'}`}>
      {languages.map((l) => (
        <button
          key={l.code}
          type="button"
          lang={l.code}
          title={l.label}
          aria-pressed={current === l.code}
          onClick={() => i18n.changeLanguage(l.code)}
          className={`px-2.5 py-1 transition ${
            current === l.code
              ? 'bg-orange-500 text-white'
              : dark
                ? 'text-slate-300 hover:bg-white/10 hover:text-white'
                : 'bg-white text-slate-600 hover:bg-slate-100'
          }`}
        >
          {l.short}
        </button>
      ))}
    </div>
  )
}
