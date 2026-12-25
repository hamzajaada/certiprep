import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

export default function SearchBar({ compact = false, autoFocus = false }) {
  const { t } = useTranslation()
  const [params] = useSearchParams()
  const [term, setTerm] = useState(params.get('q') ?? '')
  const navigate = useNavigate()

  const submit = (e) => {
    e.preventDefault()
    if (term.trim()) navigate(`/search?q=${encodeURIComponent(term.trim())}`)
  }

  return (
    <form onSubmit={submit} role="search" className="flex w-full">
      <label htmlFor={compact ? 'search-compact' : 'search-hero'} className="sr-only">{t('search.label')}</label>
      <input
        id={compact ? 'search-compact' : 'search-hero'}
        type="search"
        value={term}
        autoFocus={autoFocus}
        onChange={(e) => setTerm(e.target.value)}
        placeholder={t('search.placeholder')}
        className={`w-full rounded-s-md border-0 bg-white text-slate-800 placeholder:text-slate-400 focus:ring-2 focus:ring-orange-400 focus:outline-none ${
          compact ? 'px-3 py-2 text-sm' : 'px-5 py-4 text-base'
        }`}
      />
      <button
        type="submit"
        className={`rounded-e-md bg-orange-500 font-semibold text-white hover:bg-orange-600 ${compact ? 'px-4 text-sm' : 'px-7 text-base'}`}
      >
        {t('search.button')}
      </button>
    </form>
  )
}
