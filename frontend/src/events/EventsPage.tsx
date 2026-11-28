
import { useEffect, useState } from 'react'
import AddToCalendar from '../planning/AddToCalendar'
import WeatherPage from '../planning/WeatherPage'
import './EventsPage.css'

const API = ''

type Event = {
  id: number
  name: string
  type: string
  description: string | null
  startAt: string
  endAt: string
  visibilityZone: string
  status: string
  latitude?: number | null
  longitude?: number | null
  demo: boolean
}

type EventPage = {
  content: Event[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

type Place = {
  id: number
  name: string
  description: string | null
  distanceKm: number | null
  score: number | null
  lightPollutionLevel: number
  accessibilityScore: number
}

const eventTypes = [
  ['', 'Tous les phénomènes'],
  ['METEOR_SHOWER', 'Pluies de météores'],
  ['CONJUNCTION', 'Conjonctions'],
  ['ISS_PASS', 'Passages ISS'],
  ['LUNAR_ECLIPSE', 'Éclipses lunaires'],
  ['PLANETARY_ALIGNMENT', 'Alignements planétaires'],
  ['LUNAR_PHASE', 'Phases lunaires'],
]

function formatDate(value: string) {
  return new Intl.DateTimeFormat('fr-FR', {
    dateStyle: 'long',
    timeStyle: 'short',
    timeZone: 'Europe/Paris',
  }).format(new Date(value))
}

async function fetchJson<T>(
  url: string,
  signal?: AbortSignal
): Promise<T> {
  const response = await fetch(url, { signal })

  if (!response.ok) {
    throw new Error(`Erreur HTTP ${response.status}`)
  }

  return response.json() as Promise<T>
}

export default function EventsPage({ onOpenCalendar }: { onOpenCalendar?: (day: string) => void } = {}) {
  const [events, setEvents] = useState<Event[]>([])
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [totalElements, setTotalElements] = useState(0)

  const [type, setType] = useState('')
  const [status, setStatus] = useState('SCHEDULED')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')

  const [latitude, setLatitude] = useState<number | null>(null)
  const [longitude, setLongitude] = useState<number | null>(null)

  const [selected, setSelected] = useState<Event | null>(null)
  const [places, setPlaces] = useState<Place[]>([])
  const [placesLoading, setPlacesLoading] = useState(false)
  const [placesError, setPlacesError] = useState('')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [geoError, setGeoError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    async function loadEvents() {
      setLoading(true)
      setError('')

      const params = new URLSearchParams({
        page: String(page),
        size: '6',
      })

      if (type) {
        params.set('type', type)
      }

      if (status) {
        params.set('status', status)
      }

      if (from) {
        params.set(
          'from',
          new Date(`${from}T00:00:00`).toISOString()
        )
      }

      if (to) {
        params.set(
          'to',
          new Date(`${to}T23:59:59`).toISOString()
        )
      }

      if (latitude !== null && longitude !== null) {
        params.set('lat', String(latitude))
        params.set('lon', String(longitude))
        params.set('radiusKm', '100')
      }

      try {
        const result = await fetchJson<EventPage>(
          `${API}/api/events/search?${params}`,
          controller.signal
        )

        if (!controller.signal.aborted) {
          setEvents(result.content)
          setTotalPages(result.totalPages)
          setTotalElements(result.totalElements)
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : 'Erreur réseau'
          )
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    void loadEvents()

    return () => controller.abort()
  }, [page, type, status, from, to, latitude, longitude])

  function useMyLocation() {
    setGeoError('')

    if (!navigator.geolocation) {
      setGeoError('La géolocalisation est indisponible.')
      return
    }

    navigator.geolocation.getCurrentPosition(
      position => {
        setLatitude(position.coords.latitude)
        setLongitude(position.coords.longitude)
        setPage(0)
      },
      () => {
        setGeoError(
          'Autorise la localisation dans ton navigateur.'
        )
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
      }
    )
  }

  function resetLocation() {
    setLatitude(null)
    setLongitude(null)
    setPage(0)
  }

  async function openDetails(event: Event) {
    setSelected(event)
    setPlaces([])
    setPlacesError('')

    if (latitude === null || longitude === null) {
      return
    }

    setPlacesLoading(true)

    try {
      const params = new URLSearchParams({
        eventId: String(event.id),
        lat: String(latitude),
        lon: String(longitude),
        maxDistanceKm: '150',
        limit: '5',
      })

      const result = await fetchJson<Place[]>(
        `${API}/api/places/recommendations?${params}`
      )

      setPlaces(result)
    } catch (err) {
      setPlacesError(
        err instanceof Error
          ? err.message
          : 'Erreur de recommandation'
      )
    } finally {
      setPlacesLoading(false)
    }
  }

  return (
    <section className="events-page">
      <div className="events-heading">
        <div>
          <span className="events-eyebrow">
            EXPLORER LE CIEL
          </span>

          <h1>Phénomènes astronomiques</h1>

          <p>
            Découvre les événements à venir et trouve
            où les observer.
          </p>
        </div>

        <div className="events-counter">
          <strong>{totalElements}</strong>
          <span>événements trouvés</span>
        </div>
      </div>

      <div className="events-filters">
        <label>
          Phénomène

          <select
            value={type}
            onChange={e => {
              setType(e.target.value)
              setPage(0)
            }}
          >
            {eventTypes.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>

        <label>
          Statut

          <select
            value={status}
            onChange={e => {
              setStatus(e.target.value)
              setPage(0)
            }}
          >
            <option value="">Tous</option>
            <option value="SCHEDULED">Programmés</option>
            <option value="UPDATED">Mis à jour</option>
            <option value="CANCELLED">Annulés</option>
          </select>
        </label>

        <label>
          Du

          <input
            type="date"
            value={from}
            onChange={e => {
              setFrom(e.target.value)
              setPage(0)
            }}
          />
        </label>

        <label>
          Au

          <input
            type="date"
            value={to}
            onChange={e => {
              setTo(e.target.value)
              setPage(0)
            }}
          />
        </label>
      </div>

      <div className="events-location">
        <button
          type="button"
          onClick={useMyLocation}
        >
          📍 {latitude === null
            ? 'Utiliser ma position'
            : 'Position activée'}
        </button>

        {latitude !== null && (
          <button
            type="button"
            onClick={resetLocation}
          >
            Retirer le filtre géographique
          </button>
        )}

        <span>
          {latitude === null
            ? 'Recherche sans restriction géographique'
            : 'Recherche dans un rayon de 100 km'}
        </span>
      </div>

      {geoError && (
        <p className="events-error">{geoError}</p>
      )}

      {error && (
        <p className="events-error">{error}</p>
      )}

      {loading ? (
        <p className="events-message">
          Chargement des événements…
        </p>
      ) : events.length === 0 ? (
        <p className="events-message">
          Aucun événement trouvé.
        </p>
      ) : (
        <div className="events-grid">
          {events.map(event => (
            <article
              className="event-card"
              key={event.id}
            >
              <div className="event-card-top">
                <span className="event-type">
                  {event.type.replaceAll('_', ' ')}
                </span>

                {event.demo && (
                  <span className="event-demo">
                    Démo
                  </span>
                )}
              </div>

              <h2>{event.name}</h2>

              <p className="event-date">
                🗓 {formatDate(event.startAt)}
              </p>

              <p className="event-description">
                {event.description ||
                  'Aucune description disponible.'}
              </p>

              <div className="event-card-bottom">
                <span>
                  🌍 {event.visibilityZone}
                </span>

                <button
                  type="button"
                  onClick={() => void openDetails(event)}
                >
                  Voir les détails
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <div className="events-pagination">
        <button
          disabled={page === 0 || loading}
          onClick={() => setPage(p => p - 1)}
        >
          Précédent
        </button>

        <span>
          Page {totalPages === 0 ? 0 : page + 1}
          {' '}sur {totalPages}
        </span>

        <button
          disabled={loading || page + 1 >= totalPages}
          onClick={() => setPage(p => p + 1)}
        >
          Suivant
        </button>
      </div>

      {selected && (
        <div
          className="event-modal-backdrop"
          onClick={() => setSelected(null)}
        >
          <section
            className="event-modal"
            role="dialog"
            aria-modal="true"
            aria-label={selected.name}
            onClick={e => e.stopPropagation()}
          >
            <button
              className="event-close"
              type="button"
              onClick={() => setSelected(null)}
            >
              Fermer ✕
            </button>

            <span className="event-type">
              {selected.type.replaceAll('_', ' ')}
            </span>

            <h2>{selected.name}</h2>
            <AddToCalendar key={selected.id} id={selected.id} title={selected.name} start={selected.startAt} onOpenCalendar={onOpenCalendar} />
            {selected.latitude != null && selected.longitude != null && <details><summary>Conditions météo</summary><WeatherPage initialLat={selected.latitude} initialLon={selected.longitude} initialLabel={selected.visibilityZone} day={new Date(selected.startAt).toLocaleDateString('sv-SE',{timeZone:'Europe/Paris'})}/></details>}

            <p>{selected.description}</p>

            <dl className="event-details">
              <dt>Début</dt>
              <dd>{formatDate(selected.startAt)}</dd>

              <dt>Fin</dt>
              <dd>{formatDate(selected.endAt)}</dd>

              <dt>Zone</dt>
              <dd>{selected.visibilityZone}</dd>

              <dt>Statut</dt>
              <dd>{selected.status}</dd>
            </dl>

            <h3>Lieux d'observation recommandés</h3>

            {latitude === null ? (
              <p>
                Active ta position pour obtenir
                des recommandations.
              </p>
            ) : placesLoading ? (
              <p>Recherche des lieux…</p>
            ) : placesError ? (
              <p className="events-error">
                {placesError}
              </p>
            ) : places.length === 0 ? (
              <p>
                Aucun lieu recommandé dans cette zone.
              </p>
            ) : (
              <div className="recommended-places">
                {places.map(place => (
                  <div
                    className="recommended-place"
                    key={place.id}
                  >
                    <strong>{place.name}</strong>

                    <span>
                      {place.distanceKm} km ·
                      {' '}Score {place.score}
                    </span>

                    <small>
                      Pollution lumineuse :
                      {' '}{place.lightPollutionLevel}/5
                      {' · '}
                      Accessibilité :
                      {' '}{place.accessibilityScore}/5
                    </small>
                  </div>
                ))}
              </div>
            )}

            <p className="events-disclaimer">
              Les zones de visibilité et les notes
              des lieux sont simplifiées. Elles ne
              garantissent pas les conditions réelles
              d'observation.
            </p>
          </section>
        </div>
      )}
    </section>
  )
}
