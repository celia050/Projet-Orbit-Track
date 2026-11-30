import { useEffect, useState } from 'react'
import { authFetch } from '../auth/api'
import CalendarButton from '../components/CalendarButton'
import WeatherPage from './WeatherPage'
type Entry = { id: number; event_id: number | null; title: string; day: string; notes: string; kind: string; latitude: number | null; longitude: number | null; status: string | null }
function dateKey(d: Date) { return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}` }
export default function CalendarPage({ initialDay = '' }: { initialDay?: string }) {
  const [day,setDay]=useState(() => initialDay || dateKey(new Date()))
  const [month,setMonth]=useState(() => {
    const d = initialDay ? new Date(`${initialDay}T12:00:00`) : new Date()
    return new Date(d.getFullYear(), d.getMonth(), 1)
  })
  const [week,setWeek]=useState(false)
  const [entries,setEntries]=useState<Entry[]>([])
  const [title,setTitle]=useState('')
  const [notes,setNotes]=useState('')
  const [editing,setEditing]=useState<number|null>(null)
  const [error,setError]=useState('')
  const [message,setMessage]=useState('')
  const [weather,setWeather]=useState<Entry|null>(null)
  const [busy,setBusy]=useState(false)
  async function refresh() { const r=await authFetch('/api/me/calendar'); if(!r.ok) throw new Error(); setEntries(await r.json() as Entry[]) }
  useEffect(()=>{ void authFetch('/api/me/calendar').then(async r=>{if(!r.ok) throw new Error();setEntries(await r.json() as Entry[])}).catch(()=>setError('Calendrier indisponible.')) },[])
  async function save() {
    setBusy(true);setError('');setMessage('')
    try { const r=await authFetch(`/api/me/calendar${editing===null?'':`/${editing}`}`,{method:editing===null?'POST':'PUT',body:JSON.stringify({title,day,notes})});if(!r.ok) throw new Error();setTitle('');setNotes('');setEditing(null);await refresh();setMessage('Calendrier mis à jour.') } catch {setError('Enregistrement impossible.')} finally {setBusy(false)}
  }
  async function remove(id:number) { setBusy(true);setError('');setMessage('');try {const r=await authFetch(`/api/me/calendar/${id}`,{method:'DELETE'});if(!r.ok) throw new Error();await refresh();setEditing(null);setTitle('');setNotes('');setWeather(null);setMessage('Entrée supprimée.')}catch{setError('Suppression impossible.')}finally{setBusy(false)} }
  const start=week?new Date(`${day}T12:00:00`):new Date(month)
  start.setDate(start.getDate()-(start.getDay()+6)%7)
  const days=Array.from({length:week?7:42},(_,i)=>{const d=new Date(start);d.setDate(d.getDate()+i);return d})
  function move(delta:number) { if(week){const d=new Date(`${day}T12:00:00`);d.setDate(d.getDate()+delta*7);setDay(dateKey(d));setMonth(new Date(d.getFullYear(),d.getMonth(),1))}else setMonth(new Date(month.getFullYear(),month.getMonth()+delta,1)) }
  function selectDay(key: string) {
    const d = new Date(`${key}T12:00:00`)
    setDay(key)
    setMonth(new Date(d.getFullYear(), d.getMonth(), 1))
    setEditing(null)
    setTitle('')
    setNotes('')
    setWeather(null)
    setMessage('')
  }
  function category(e: Entry) {
    return e.kind === 'OUTING' ? 'outing' : e.event_id ? 'phenomenon' : 'personal'
  }
  return <section className="page planning-page personal-calendar"><h1>Mon calendrier</h1><div className="map-actions"><button onClick={()=>selectDay(dateKey(new Date()))}>Aujourd'hui</button><button onClick={()=>move(-1)}>Précédent</button><strong>{month.toLocaleDateString('fr-FR',{month:'long',year:'numeric'})}</strong><button onClick={()=>move(1)}>Suivant</button><button onClick={()=>setWeek(!week)}>{week?'Vue mensuelle':'Vue hebdomadaire'}</button></div>
  <div className="planning-calendar">{['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'].map(d=><strong key={d}>{d}</strong>)}{days.map(d=>{const key=dateKey(d);return <button key={key} aria-pressed={day===key} onClick={()=>selectDay(key)} className={d.getMonth() !== month.getMonth() ? 'calendar-other-month' : ''}>
      <span className="calendar-day-number">{d.getDate()}</span>
      {entries.filter(e=>e.day===key).slice(0,3).map(e=>
        <span key={e.id} title={e.title} className={`calendar-entry-label ${category(e)}`}>{e.title}</span>
      )}
      {entries.filter(e=>e.day===key).length > 3 && <small>+{entries.filter(e=>e.day===key).length-3}</small>}</button>})}</div>
  <div className="calendar-legend">
    <span className="calendar-entry-label phenomenon">Phénomène</span>
    <span className="calendar-entry-label personal">Personnel</span>
    <span className="calendar-entry-label outing">Sortie inscrite</span>
  </div>
  <h2>{new Date(`${day}T12:00:00`).toLocaleDateString('fr-FR',{dateStyle:'full'})}</h2>
  {message && <p role="status" className="calendar-saved">{message}</p>}
  {!entries.some(e=>e.day===day) && <p>Aucune entrée pour cette journée.</p>}{error&&<p role="alert">{error}</p>}{entries.filter(e=>e.day===day).map(e=><article className={`card calendar-detail ${category(e)}`} key={e.id}><h3>{e.title}</h3><p>{e.notes}</p><small>{e.kind==='OUTING'?'Sortie inscrite':e.event_id?'Phénomène enregistré':'Événement personnel'} {e.status==='CANCELLED'?'· Annulé':''}</small><div className="map-actions">{e.event_id&&<CalendarButton eventId={e.event_id}/>} {e.id>0&&<><button disabled={busy} onClick={()=>{setEditing(e.id);setTitle(e.title);setNotes(e.notes)}}>Modifier</button><button disabled={busy} onClick={()=>void remove(e.id)}>Supprimer</button></>}{e.latitude!==null&&e.longitude!==null&&<button onClick={()=>setWeather(e)}>Météo</button>}</div></article>)}
  <form className="form-card" onSubmit={e=>{e.preventDefault();void save()}}><h3>{editing===null?'Ajouter un événement ou une note':'Modifier l’entrée'}</h3><label>Titre<input required maxLength={200} value={title} onChange={e=>setTitle(e.target.value)}/></label><label>Notes<textarea maxLength={4000} value={notes} onChange={e=>setNotes(e.target.value)}/></label><button type="submit" className="primary" disabled={busy}>Enregistrer</button>{editing!==null&&<button type="button" onClick={()=>{setEditing(null);setTitle('');setNotes('')}}>Annuler</button>}</form>
  {weather&&<WeatherPage key={weather.id} initialLat={weather.latitude!} initialLon={weather.longitude!} day={weather.day}/>}</section>
}
