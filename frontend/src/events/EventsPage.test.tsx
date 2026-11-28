
/**
 * @vitest-environment jsdom
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import EventsPage from './EventsPage'

const event = {
  id: 1,
  name: 'Géminides 2026',
  type: 'METEOR_SHOWER',
  description: 'Une pluie de météores spectaculaire.',
  startAt: '2026-12-14T02:00:00Z',
  endAt: '2026-12-14T05:00:00Z',
  visibilityZone: 'France',
  status: 'SCHEDULED',
  demo: true,
}

const secondEvent = {
  ...event,
  id: 2,
  name: 'Conjonction Lune Jupiter',
  type: 'CONJUNCTION',
  description: null,
  demo: false,
}

const place = {
  id: 10,
  name: 'Observatoire de Paris',
  description: 'Lieu recommandé',
  distanceKm: 15,
  score: 85,
  lightPollutionLevel: 2,
  accessibilityScore: 5,
}

function response(data: unknown, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => data,
  }
}

function eventPage(
  events: Array<typeof event | typeof secondEvent> = [event],
  page = 0,
  totalPages = 1,
) {
  return {
    content: events,
    page,
    size: 6,
    totalElements: events.length,
    totalPages,
  }
}

const fetchMock = vi.fn()

function mockLocation(
  latitude = 48.85,
  longitude = 2.35,
) {
  const getCurrentPosition = vi.fn(
    (success: PositionCallback) => {
      success({
        coords: {
          latitude,
          longitude,
        },
      } as GeolocationPosition)
    },
  )

  vi.stubGlobal('navigator', {
    geolocation: { getCurrentPosition },
  })

  return getCurrentPosition
}

beforeEach(() => {
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('EventsPage - affichage', () => {
  it('affiche les événements récupérés depuis API', async () => {
    fetchMock.mockResolvedValue(response(eventPage()))

    render(<EventsPage />)

    expect(
      await screen.findByText('Géminides 2026'),
    ).toBeTruthy()

    expect(screen.getByText('Démo')).toBeTruthy()
    expect(screen.getByText(/France/)).toBeTruthy()
    expect(screen.getByText('1')).toBeTruthy()

    const url = String(fetchMock.mock.calls[0][0])
    const params = new URL(
      url,
      'http://localhost',
    ).searchParams

    expect(params.get('page')).toBe('0')
    expect(params.get('size')).toBe('6')
    expect(params.get('status')).toBe('SCHEDULED')
  })

  it('affiche un message si aucun événement existe', async () => {
    fetchMock.mockResolvedValue(response(eventPage([])))

    render(<EventsPage />)

    expect(
      await screen.findByText('Aucun événement trouvé.'),
    ).toBeTruthy()
  })

  it('affiche une erreur HTTP', async () => {
    fetchMock.mockResolvedValue(response(null, 500))

    render(<EventsPage />)

    expect(
      await screen.findByText('Erreur HTTP 500'),
    ).toBeTruthy()
  })

  it('affiche une erreur réseau', async () => {
    fetchMock.mockRejectedValue(
      new Error('Connexion impossible'),
    )

    render(<EventsPage />)

    expect(
      await screen.findByText('Connexion impossible'),
    ).toBeTruthy()
  })

  it('affiche la description de secours', async () => {
    fetchMock.mockResolvedValue(
      response(eventPage([secondEvent])),
    )

    render(<EventsPage />)

    expect(
      await screen.findByText(
        'Aucune description disponible.',
      ),
    ).toBeTruthy()
  })
})

describe('EventsPage - filtres et pagination', () => {
  it('filtre les événements par type', async () => {
    fetchMock.mockResolvedValue(response(eventPage()))

    render(<EventsPage />)

    await screen.findByText('Géminides 2026')

    fireEvent.change(
      screen.getByLabelText('Phénomène'),
      {
        target: { value: 'METEOR_SHOWER' },
      },
    )

    await waitFor(() => {
      const lastCall = fetchMock.mock.calls.at(-1)

      const url = new URL(
        String(lastCall?.[0]),
        'http://localhost',
      )

      expect(
        url.searchParams.get('type'),
      ).toBe('METEOR_SHOWER')

      expect(
        url.searchParams.get('page'),
      ).toBe('0')
    })
  })

  it('filtre les événements par statut', async () => {
    fetchMock.mockResolvedValue(response(eventPage()))

    render(<EventsPage />)

    await screen.findByText('Géminides 2026')

    fireEvent.change(
      screen.getByLabelText('Statut'),
      {
        target: { value: 'CANCELLED' },
      },
    )

    await waitFor(() => {
      const lastCall = fetchMock.mock.calls.at(-1)

      const url = new URL(
        String(lastCall?.[0]),
        'http://localhost',
      )

      expect(
        url.searchParams.get('status'),
      ).toBe('CANCELLED')
    })
  })

  it('ajoute les dates dans les paramètres de recherche', async () => {
    fetchMock.mockResolvedValue(response(eventPage()))

    render(<EventsPage />)

    await screen.findByText('Géminides 2026')

    fireEvent.change(
      screen.getByLabelText('Du'),
      {
        target: { value: '2026-12-01' },
      },
    )

    fireEvent.change(
      screen.getByLabelText('Au'),
      {
        target: { value: '2026-12-31' },
      },
    )

    await waitFor(() => {
      const lastCall = fetchMock.mock.calls.at(-1)

      const url = new URL(
        String(lastCall?.[0]),
        'http://localhost',
      )

      expect(url.searchParams.get('from')).toBeTruthy()
      expect(url.searchParams.get('to')).toBeTruthy()
    })
  })

  it('passe à la page suivante puis précédente', async () => {
    fetchMock.mockImplementation(async (url: string) => {
      const params = new URL(
        url,
        'http://localhost',
      ).searchParams

      const page = Number(params.get('page'))

      return response(
        eventPage([event], page, 3),
      )
    })

    render(<EventsPage />)

    await screen.findByText('Géminides 2026')

    fireEvent.click(screen.getByText('Suivant'))

    await waitFor(() => {
      expect(
        screen.getByText(/Page 2 sur 3/),
      ).toBeTruthy()
    })

    fireEvent.click(screen.getByText('Précédent'))

    await waitFor(() => {
      expect(
        screen.getByText(/Page 1 sur 3/),
      ).toBeTruthy()
    })
  })
})

describe('EventsPage - détails', () => {
  it('ouvre les détails sans géolocalisation', async () => {
    fetchMock.mockResolvedValue(response(eventPage()))

    render(<EventsPage />)

    await screen.findByText('Géminides 2026')

    fireEvent.click(
      screen.getByText('Voir les détails'),
    )

    expect(
      screen.getByRole('dialog'),
    ).toBeTruthy()

    expect(
      screen.getByText(
        /Active ta position pour obtenir/,
      ),
    ).toBeTruthy()
  })

  it('ferme la fenêtre de détails', async () => {
    fetchMock.mockResolvedValue(response(eventPage()))

    render(<EventsPage />)

    await screen.findByText('Géminides 2026')

    fireEvent.click(
      screen.getByText('Voir les détails'),
    )

    fireEvent.click(
      screen.getByText('Fermer ✕'),
    )

    expect(
      screen.queryByRole('dialog'),
    ).toBeNull()
  })
})

describe('EventsPage - géolocalisation', () => {
  it('affiche une erreur si géolocalisation indisponible', async () => {
    vi.stubGlobal('navigator', {})

    fetchMock.mockResolvedValue(response(eventPage()))

    render(<EventsPage />)

    await screen.findByText('Géminides 2026')

    fireEvent.click(
      screen.getByText(/Utiliser ma position/),
    )

    expect(
      screen.getByText(
        'La géolocalisation est indisponible.',
      ),
    ).toBeTruthy()
  })

  it('active et retire le filtre géographique', async () => {
    mockLocation()

    fetchMock.mockResolvedValue(response(eventPage()))

    render(<EventsPage />)

    await screen.findByText('Géminides 2026')

    fireEvent.click(
      screen.getByText(/Utiliser ma position/),
    )

    await waitFor(() => {
      const lastCall = fetchMock.mock.calls.at(-1)

      const params = new URL(
        String(lastCall?.[0]),
        'http://localhost',
      ).searchParams

      expect(params.get('lat')).toBe('48.85')
      expect(params.get('lon')).toBe('2.35')
      expect(params.get('radiusKm')).toBe('100')
    })

    fireEvent.click(
      screen.getByText(
        'Retirer le filtre géographique',
      ),
    )

    await waitFor(() => {
      const lastCall = fetchMock.mock.calls.at(-1)

      const params = new URL(
        String(lastCall?.[0]),
        'http://localhost',
      ).searchParams

      expect(params.has('lat')).toBe(false)
      expect(params.has('lon')).toBe(false)
    })
  })

  it('affiche les lieux recommandés', async () => {
    mockLocation()

    fetchMock.mockImplementation(async (url: string) => {
      if (
        url.startsWith(
          '/api/places/recommendations',
        )
      ) {
        return response([place])
      }

      return response(eventPage())
    })

    render(<EventsPage />)

    await screen.findByText('Géminides 2026')

    fireEvent.click(
      screen.getByText(/Utiliser ma position/),
    )

    await screen.findByText(/Position activée/)

    fireEvent.click(
      screen.getByText('Voir les détails'),
    )

    expect(
      await screen.findByText(
        'Observatoire de Paris',
      ),
    ).toBeTruthy()

    expect(
      screen.getByText(/Score 85/),
    ).toBeTruthy()
  })

  it('affiche une erreur si API recommandations échoue', async () => {
    mockLocation()

    fetchMock.mockImplementation(async (url: string) => {
      if (
        url.startsWith(
          '/api/places/recommendations',
        )
      ) {
        return response(null, 503)
      }

      return response(eventPage())
    })

    render(<EventsPage />)

    await screen.findByText('Géminides 2026')

    fireEvent.click(
      screen.getByText(/Utiliser ma position/),
    )

    await screen.findByText(/Position activée/)

    fireEvent.click(
      screen.getByText('Voir les détails'),
    )

    expect(
      await screen.findByText(
        'Erreur HTTP 503',
      ),
    ).toBeTruthy()
  })
})
