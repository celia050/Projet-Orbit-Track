import { useState, useContext, useEffect } from 'react'
import { AuthContext } from '../auth/authContext'
import { authFetch } from '../auth/api'

type Props = {
  id: number
  title: string
  start: string
  onOpenCalendar?: (day: string) => void
}

export default function AddToCalendar({ id, title, start, onOpenCalendar }: Props) {
  const user = useContext(AuthContext)?.user
  const [saved, setSaved] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [checked, setChecked] = useState(false)
  const day = new Date(start).toLocaleDateString('sv-SE', { timeZone: 'Europe/Paris' })

  useEffect(() => {
    if (!user) return
    let cancelled = false

    authFetch('/api/me/calendar')
      .then(async r => {
        if (!r.ok) throw new Error()
        return r.json() as Promise<{ event_id: number | null }[]>
      })
      .then(items => {
        if (!cancelled) setSaved(items.some(e => e.event_id === id))
      })
      .catch(() => {
        if (!cancelled) setError('Vérification du calendrier indisponible.')
      })
      .finally(() => {
        if (!cancelled) setChecked(true)
      })

    return () => { cancelled = true }
  }, [id, user])

  if (!user) return null

  async function add() {
    if (saved || busy) return
    setBusy(true)
    setError('')
    try {
      const r = await authFetch('/api/me/calendar', {
        method: 'POST',
        body: JSON.stringify({ eventId: id, title, day, notes: '' })
      })
      if (!r.ok) throw new Error()
      setSaved(true)
    } catch {
      setError('Ajout impossible. Réessayez.')
    } finally {
      setBusy(false)
    }
  }

  return <div className="calendar-add-actions">
    {saved ? (
      <>
        <span className="calendar-saved">✓ Dans mon calendrier</span>
        {onOpenCalendar && <button type="button" onClick={() => onOpenCalendar(day)}>
          Voir mon calendrier
        </button>}
      </>
    ) : (
      <button type="button" disabled={busy || !checked} onClick={() => void add()}>
        {busy ? 'Ajout…' : !checked ? 'Vérification…' : '+ Ajouter à mon calendrier'}
      </button>
    )}
    {error && <p role="alert">{error}</p>}
  </div>
}
