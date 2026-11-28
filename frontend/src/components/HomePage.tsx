import { useEffect, useState } from 'react'
import { fetchOutings, formatDate, typeLabel, type Outing } from '../sorties/api'
import {
  Compass,
  UsersThree,
  Newspaper,
  Bell,
  ArrowRight,
  Sparkle,
} from '@phosphor-icons/react'
import type { NavigationPage } from './Sidebar'
import './HomePage.css'

interface HomePageProps {
  onNavigate: (page: NavigationPage) => void
  isAuthenticated: boolean
  onLogin: () => void
}

export default function HomePage({
  onNavigate,
  isAuthenticated,
  onLogin,
}: HomePageProps) {
  const [upcoming, setUpcoming] = useState<Outing[] | null>(null)
  const [upcomingError, setUpcomingError] = useState(false)
  useEffect(() => {
    let cancelled = false
    fetchOutings().then((events) => {
      if (!cancelled) setUpcoming(events.filter((event) => event.status !== 'CANCELLED' && Date.parse(event.startAt) >= Date.now()).sort((a, b) => Date.parse(a.startAt) - Date.parse(b.startAt)).slice(0, 3))
    }).catch(() => { if (!cancelled) setUpcomingError(true) })
    return () => { cancelled = true }
  }, [])
  const features = [
    {
      title: 'Explorer le ciel',
      description:
        'Découvrez les prochains phénomènes astronomiques grâce à la liste et à la carte interactive.',
      icon: Compass,
      color: 'blue',
      action: () => onNavigate('outings'),
    },
    {
      title: 'Observer ensemble',
      description:
        'Participez aux sorties astronomiques et échangez avec les autres passionnés.',
      icon: UsersThree,
      color: 'purple',
      action: () => onNavigate('outings'),
    },
    {
      title: 'Actualités astronomiques',
      description:
        'Enrichissez vos connaissances avec les articles consacrés à l’univers.',
      icon: Newspaper,
      color: 'blue',
      action: () => onNavigate('articles'),
    },
    {
      title: 'Ne manquez aucun événement',
      description:
        'Configurez vos alertes pour suivre les phénomènes qui vous intéressent.',
      icon: Bell,
      color: 'purple',
      action: () =>
        isAuthenticated ? onNavigate('alerts') : onLogin(),
    },
  ]

  return (
    <div className="home-page">
      <section className="home-hero">
        <div className="hero-planet" aria-hidden="true" />

        <div className="hero-content">
          <div className="hero-eyebrow">
            <Sparkle size={18} weight="fill" />
            Votre voyage commence ici
          </div>

          <h1>
            L'univers à portée
            <br />
            <span>de main.</span>
          </h1>

          <p>
            Explorez les phénomènes astronomiques, découvrez
            les meilleurs lieux d'observation et partagez
            votre passion pour l'espace.
          </p>

          <button
            className="hero-button"
            type="button"
            onClick={() => onNavigate('outings')}
          >
            Explorer le ciel
            <ArrowRight size={20} weight="bold" />
          </button>
        </div>
      </section>

      <section className="home-upcoming">
        <div className="home-section-heading"><span>À venir</span><h2>Prochains phénomènes</h2></div>
        {upcomingError ? <p>Impossible de charger les événements.</p> : upcoming === null ? <p>Chargement…</p> : upcoming.length === 0 ? <p>Aucun événement à venir.</p> : (
          <div className="upcoming-grid">{upcoming.map((event) => (
            <button className="upcoming-card" key={event.eventId} type="button" onClick={() => onNavigate('outings')}>
              <span>{typeLabel(event.type)}</span><strong>{event.name}</strong><small>{formatDate(event.startAt)}</small><small>{event.visibilityZone}</small>
            </button>
          ))}</div>
        )}
      </section>
      <section className="home-features">
        <div className="home-section-heading">
          <span>Explorez sans limites</span>
          <h2>Votre prochaine aventure</h2>
          <p>
            Retrouvez toutes les fonctionnalités d'Orbit Track.
          </p>
        </div>

        <div className="feature-grid">
          {features.map((feature) => {
            const Icon = feature.icon

            return (
              <button
                key={feature.title}
                type="button"
                className={`feature-card feature-${feature.color}`}
                onClick={feature.action}
              >
                <div className="feature-icon">
                  <Icon size={32} weight="duotone" />
                </div>

                <h3>{feature.title}</h3>
                <p>{feature.description}</p>

                <span className="feature-action">
                  Découvrir <ArrowRight size={16} />
                </span>
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )
}
