import { useEffect, useMemo, useState } from 'react'
import { Trans } from 'react-i18next'
import Modal from '../ui/Modal'
import { Loader } from '../ui/Misc'
import { useTranslation } from 'react-i18next'

/**
 * Page d'administration générique : tableau + recherche + formulaire de création / modification + suppression.
 * fields : [{ name, label, type: text|number|textarea|select|checkbox|color|date|multiselect, options, required, lockedOnEdit, help }]
 */
export default function CrudPage({ title, subtitle, load, columns, fields, emptyForm, toForm, toPayload, create, update, remove, idOf, searchText, extraLoad }) {
  const { t } = useTranslation()
  const [items, setItems] = useState(null)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState(null) // null | 'new' | item
  const [form, setForm] = useState(emptyForm)
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const [toDelete, setToDelete] = useState(null)
  const [flash, setFlash] = useState('')

  const refresh = () =>
    load()
      .then(setItems)
      .catch((e) => setError(e.message))

  useEffect(() => {
    refresh()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!items) return []
    return term ? items.filter((it) => searchText(it).toLowerCase().includes(term)) : items
  }, [items, query, searchText])

  const openNew = () => {
    setForm(emptyForm)
    setFormError('')
    setEditing('new')
  }
  const openEdit = (item) => {
    setForm(toForm(item))
    setFormError('')
    setEditing(item)
  }
  const showFlash = (msg) => {
    setFlash(msg)
    setTimeout(() => setFlash(''), 3000)
  }

  const submit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setFormError('')
    try {
      const payload = toPayload(form)
      if (editing === 'new') await create(payload)
      else await update(idOf(editing), payload)
      setEditing(null)
      await refresh()
      extraLoad?.()
      showFlash(editing === 'new' ? t('crud.created') : t('crud.saved'))
    } catch (err) {
      setFormError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const confirmDelete = async () => {
    try {
      await remove(idOf(toDelete))
      setToDelete(null)
      await refresh()
      extraLoad?.()
      showFlash(t('crud.deleted'))
    } catch (err) {
      setToDelete(null)
      setError(err.message)
    }
  }

  const set = (name, value) => setForm((f) => ({ ...f, [name]: value }))

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">{title}</h1>
          {subtitle && <p className="text-sm text-slate-500">{subtitle}</p>}
        </div>
        <div className="flex gap-2">
          <input type="search" placeholder={t('crud.search')} value={query} onChange={(e) => setQuery(e.target.value)} className="input w-56" />
          <button onClick={openNew} className="btn-primary">{t('crud.add')}</button>
        </div>
      </div>

      {flash && <p className="mt-4 rounded-md bg-green-50 px-4 py-2 text-sm text-green-700" role="status">{flash}</p>}
      {error && (
        <p className="mt-4 flex justify-between rounded-md bg-red-50 px-4 py-2 text-sm text-red-700" role="alert">
          {error}
          <button onClick={() => setError('')} className="font-bold">×</button>
        </p>
      )}

      <div className="card mt-6 overflow-x-auto">
        {items === null ? (
          <Loader />
        ) : (
          <table className="w-full text-start text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500 uppercase">
              <tr>
                {columns.map((c) => <th key={c.label} className="px-4 py-3 font-semibold">{c.label}</th>)}
                <th className="px-4 py-3 text-end font-semibold">{t('crud.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map((item) => (
                <tr key={idOf(item)} className="hover:bg-slate-50">
                  {columns.map((c) => <td key={c.label} className="px-4 py-3 align-top">{c.render(item)}</td>)}
                  <td className="px-4 py-3 text-end whitespace-nowrap">
                    <button onClick={() => openEdit(item)} className="link me-3 text-xs">{t('crud.edit')}</button>
                    <button onClick={() => setToDelete(item)} className="text-xs font-medium text-red-600 hover:underline">{t('crud.delete')}</button>
                  </td>
                </tr>
              ))}
              {visible.length === 0 && (
                <tr><td colSpan={columns.length + 1} className="px-4 py-10 text-center text-slate-500">{t('crud.empty')}</td></tr>
              )}
            </tbody>
          </table>
        )}
      </div>
      {items && <p className="mt-2 text-xs text-slate-500">{t('crud.count', { n: visible.length, total: items.length })}</p>}

      {/* Formulaire */}
      {editing && (
        <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-navy-950/60 p-4" role="dialog" aria-modal="true" onClick={() => setEditing(null)}>
          <form onSubmit={submit} onClick={(e) => e.stopPropagation()} className="w-full max-w-2xl rounded-xl bg-white p-6 shadow-2xl" noValidate>
            <h2 className="text-lg font-bold text-navy-900">{editing === 'new' ? t('crud.formAdd', { title }) : t('crud.formEdit', { title })}</h2>
            {formError && <p className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{formError}</p>}
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {fields.map((f) => (
                <Field key={f.name} field={f} value={form[f.name]} onChange={(v) => set(f.name, v)} locked={editing !== 'new' && f.lockedOnEdit} />
              ))}
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={() => setEditing(null)} className="btn-outline">{t('crud.cancel')}</button>
              <button type="submit" disabled={saving} className="btn-primary">{saving ? t('common.saving') : t('common.save')}</button>
            </div>
          </form>
        </div>
      )}

      <Modal
        open={!!toDelete}
        title={t('crud.confirmTitle')}
        onClose={() => setToDelete(null)}
        actions={
          <>
            <button className="btn-outline" onClick={() => setToDelete(null)}>{t('crud.cancel')}</button>
            <button className="btn bg-red-600 text-white hover:bg-red-700" onClick={confirmDelete}>{t('crud.delete')}</button>
          </>
        }
      >
        <Trans i18nKey="crud.confirmText" values={{ id: toDelete ? idOf(toDelete) : '' }} components={{ 1: <strong /> }} />
      </Modal>
    </div>
  )
}

function Field({ field, value, onChange, locked }) {
  const { t } = useTranslation()
  const id = `f-${field.name}`
  const wide = field.type === 'textarea' || field.type === 'multiselect' || field.wide
  const label = (
    <label htmlFor={id} className="label">
      {field.label} {field.required && <span className="text-red-500">*</span>}
    </label>
  )
  let input
  switch (field.type) {
    case 'textarea':
      input = <textarea id={id} rows={3} className="input" value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
      break
    case 'select':
      input = (
        <select id={id} className="input" value={value ?? ''} disabled={locked} onChange={(e) => onChange(e.target.value)}>
          <option value="">{t('crud.choose')}</option>
          {field.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      )
      break
    case 'checkbox':
      return (
        <label className="flex items-center gap-2 self-end pb-2 text-sm font-medium text-slate-700">
          <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-orange-500" />
          {field.label}
        </label>
      )
    case 'multiselect':
      input = (
        <div className="grid max-h-40 grid-cols-2 gap-1 overflow-y-auto rounded-md border border-slate-300 p-2 sm:grid-cols-3">
          {field.options.map((o) => (
            <label key={o.value} className="flex items-center gap-2 text-xs">
              <input
                type="checkbox"
                className="accent-orange-500"
                checked={(value ?? []).includes(o.value)}
                onChange={(e) => onChange(e.target.checked ? [...(value ?? []), o.value] : (value ?? []).filter((v) => v !== o.value))}
              />
              {o.label}
            </label>
          ))}
        </div>
      )
      break
    case 'color':
      input = (
        <div className="flex gap-2">
          <input type="color" value={value || '#1D4ED8'} onChange={(e) => onChange(e.target.value)} className="h-10 w-12 rounded border border-slate-300" />
          <input id={id} className="input" value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
        </div>
      )
      break
    default:
      input = (
        <input
          id={id}
          type={field.type ?? 'text'}
          className="input disabled:bg-slate-100"
          value={value ?? ''}
          disabled={locked}
          onChange={(e) => onChange(field.type === 'number' ? e.target.value : e.target.value)}
        />
      )
  }
  return (
    <div className={wide ? 'sm:col-span-2' : ''}>
      {label}
      {input}
      {field.help && <p className="mt-1 text-xs text-slate-500">{field.help}</p>}
    </div>
  )
}
