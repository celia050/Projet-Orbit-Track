import { useEffect, useState } from 'react'
import { observationScore } from './weather'

type Forecast = { hourly: { time: string[]; cloud_cover: number[]; relative_humidity_2m: number[]; precipitation: number[]; wind_speed_10m: number[]; temperature_2m: number[]; is_day: number[] } }
type Location = { label: string; lat: number; lon: number }
type SkyEvent = { id: number; name: string; startAt: string; status: string; latitude?: number | null; longitude?: number | null; visibilityZone: string }
type Feature = { properties: { label: string }; geometry: { coordinates: number[] } }
const parisDay = (date: Date) => date.toLocaleDateString('sv-SE', { timeZone: 'Europe/Paris' })

export default function WeatherPage({ initialLat, initialLon, initialLabel, day = '' }: { initialLat?: number; initialLon?: number; initialLabel?: string; day?: string }) {
  const embedded = initialLat != null && initialLon != null
  const [location, setLocation] = useState<Location | null>(embedded ? { label: initialLabel || 'Lieu du phénomène', lat: initialLat!, lon: initialLon! } : null)
  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState<Location[]>([])
  const [searchError, setSearchError] = useState('')
  const [searching, setSearching] = useState(false)
  const [events, setEvents] = useState<SkyEvent[]>([])
  const [eventId, setEventId] = useState('')
  const [selectedDay, setSelectedDay] = useState(day)
  const [data, setData] = useState<Forecast | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [locating, setLocating] = useState(false)
  const [eventError, setEventError] = useState('')
  useEffect(() => {
    if (embedded) return
    const controller = new AbortController()
    fetch('/api/events', { signal: controller.signal }).then(r => {
      if (!r.ok) throw new Error()
      return r.json() as Promise<SkyEvent[]>
    }).then(items => setEvents(items.filter(e => e.status !== 'CANCELLED' && e.latitude != null && e.longitude != null && parisDay(new Date(e.startAt)) >= parisDay(new Date())))).catch(() => {
      if (!controller.signal.aborted) setEventError('Liste des phénomènes indisponible.')
    })
    return () => controller.abort()
  }, [embedded])
  useEffect(() => {
    if (query.trim().length < 3 || query === location?.label) return
    const controller = new AbortController()
    const timer = window.setTimeout(async () => {
      setSearching(true); setSearchError('')
      try {
        const r = await fetch(`/api/weather/locations?q=${encodeURIComponent(query.trim())}`, { signal: controller.signal })
        if (!r.ok) throw new Error()
        const result = await r.json() as { features: Feature[] }
        if (!controller.signal.aborted) {
          const items = result.features.map(f => ({ label: f.properties.label, lat: f.geometry.coordinates[1], lon: f.geometry.coordinates[0] }))
          setSuggestions(items)
          if (!items.length) setSearchError('Aucun lieu trouvé. Essayez une autre adresse.')
        }
      } catch { if (!controller.signal.aborted) setSearchError('Recherche indisponible. Réessayez.') }
      finally { if (!controller.signal.aborted) setSearching(false) }
    }, 350)
    return () => { window.clearTimeout(timer); controller.abort() }
  }, [query, location])
  function choose(place: Location, date = day) {
    setLocation(place); setQuery(place.label); setSuggestions([]); setSearchError(''); setSearching(false); setSelectedDay(date); setData(null); setError('')
  }
  function locate() {
    if (!navigator.geolocation) { setError('Géolocalisation indisponible. Recherchez une adresse.'); return }
    setLocating(true); setError('')
    navigator.geolocation.getCurrentPosition(p => {
      choose({ label: 'Ma position', lat: p.coords.latitude, lon: p.coords.longitude }); setEventId(''); setLocating(false)
    }, () => { setError('Position inaccessible ou refusée. Vous pouvez rechercher une adresse.'); setLocating(false) }, { timeout: 10000 })
  }
  const [referenceTime] = useState(() => Date.now())
  const today = parisDay(new Date(referenceTime))
  const last = parisDay(new Date(referenceTime + 6 * 86400000))
  const outside = Boolean(selectedDay && (selectedDay < today || selectedDay > last))
  async function load(ignoreDate = false) {
    if (!location || (outside && !ignoreDate)) return
    if (ignoreDate) setSelectedDay('')
    setBusy(true); setError(''); setData(null)
    try {
      const response = await fetch(`/api/weather?lat=${location.lat}&lon=${location.lon}`, {
        signal: AbortSignal.timeout(15000)
      })
      if (!response.ok) throw new Error()
      setData(await response.json() as Forecast)
    } catch { setError('Prévisions météo indisponibles ou délai dépassé. Réessayez.') } finally { setBusy(false) }
  }
  const h = data?.hourly
  const now = new Date().toLocaleString('sv-SE', { timeZone: 'Europe/Paris' }).replace(' ', 'T').slice(0, 16)
  const rows = h ? h.time.map((time, i) => ({ time, i, score: observationScore(h.cloud_cover[i], h.relative_humidity_2m[i], h.precipitation[i], h.wind_speed_10m[i], h.is_day[i]) })).filter(r => (!selectedDay || r.time.startsWith(selectedDay)) && r.time >= now && !h.is_day[r.i]) : []
  const best = [...rows].sort((a,b) => b.score-a.score)[0]
  return <section className="page planning-page weather-location-search"><h1>Météo astronomique</h1><p>Prévisions sur 7 jours · heure de Paris</p>
    <form className="form-card" onSubmit={e => { e.preventDefault(); void load() }}>
      <label>Ville, adresse ou code postal<input value={query} disabled={busy || locating} placeholder="Ex. Paris, 75001, Chambly" onChange={e => { setQuery(e.target.value); setLocation(null); setEventId(''); setSuggestions([]); setSearching(false); setSearchError(''); setError(''); setData(null); setSelectedDay(day) }}/></label>
      {searching && <p role="status">Recherche de lieux…</p>}
      {searchError && <p role="status">{searchError}</p>}
      {suggestions.length > 0 && <div className="weather-suggestions">{suggestions.map((p,i) => <button type="button" key={`${p.label}-${i}`} onClick={() => choose(p)}>{p.label}</button>)}</div>}
      <button type="button" disabled={busy || locating} onClick={locate}>{locating ? 'Localisation…' : 'Ma position'}</button>
      {!embedded && <label>Ou choisir un phénomène<select value={eventId} disabled={busy || locating} onChange={e => { setEventId(e.target.value); const item = events.find(x => String(x.id) === e.target.value); if (item) choose({ label: item.visibilityZone, lat: item.latitude!, lon: item.longitude! }, parisDay(new Date(item.startAt))); else { setLocation(null); setQuery(''); setSelectedDay(''); setData(null); setSearching(false); setSuggestions([]); setSearchError(''); setError('') } }}><option value="">Choisir un phénomène</option>{events.map(e => <option key={e.id} value={e.id}>{e.name} — {parisDay(new Date(e.startAt))}</option>)}</select></label>}
      {eventError && <p>{eventError}</p>}
      {location && <p>Lieu sélectionné : <strong>{location.label}</strong>{selectedDay && ` · ${selectedDay}`}</p>}
      {outside ? (
        <div className="card">
          <h3>Prévisions pas encore disponibles</h3>
          <p>Ce phénomène est en dehors de la période de prévision. Revenez dans les 7 jours précédant sa date.</p>
          <button type="button" className="primary" disabled={busy || locating} onClick={() => void load(true)}>
            {busy ? 'Chargement…' : 'Consulter la météo actuelle du lieu'}
          </button>
        </div>
      ) : (
        <button type="submit" className="primary" disabled={busy || locating || !location}>
          {busy ? 'Chargement…' : 'Consulter les prévisions'}
        </button>
      )}
    </form>{error && <p role="alert">{error}</p>}
    {data && !best && <p>Aucune prévision nocturne disponible pour cette date.</p>}
    {best && h && <><div className="card"><h2>Meilleure heure d’observation</h2><strong className="weather-score">{best.score}/100</strong><p>{best.time.replace('T',' à ')}</p><p>{best.score >= 75 ? 'Favorable' : best.score >= 50 ? 'Moyen' : 'Défavorable'}</p><div className="weather-metrics">{[['Nuages', `${h.cloud_cover[best.i]} %`], ['Température', `${h.temperature_2m[best.i]} °C`], ['Humidité', `${h.relative_humidity_2m[best.i]} %`], ['Vent', `${h.wind_speed_10m[best.i]} km/h`], ['Pluie', `${h.precipitation[best.i]} mm`]].map(([label,value]) => <div key={label}><small>{label}</small><strong>{value}</strong></div>)}</div></div><div className="planning-scroll"><table><thead><tr><th>Heure</th><th>Score</th><th>Nuages</th><th>Temp.</th><th>Humidité</th><th>Vent</th><th>Pluie</th></tr></thead><tbody>{rows.map(r=><tr key={r.time}><td>{r.time.replace('T',' ')}</td><td>{r.score}/100</td><td>{h.cloud_cover[r.i]} %</td><td>{h.temperature_2m[r.i]} °C</td><td>{h.relative_humidity_2m[r.i]} %</td><td>{h.wind_speed_10m[r.i]} km/h</td><td>{h.precipitation[r.i]} mm</td></tr>)}</tbody></table></div></>}
    <p className="hint">Sources : Open-Meteo et Géoplateforme (adresses françaises). Score météo indicatif pour le ciel nocturne, sans pollution lumineuse ni visibilité astronomique calculée.</p></section>
}
