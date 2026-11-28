// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import ArticleDuJour from './ArticleDuJour'

const articles = [
  {
    id: 1,
    title: 'Les étoiles',
    content: 'Les étoiles produisent de la lumière.',
    articleDate: '2026-11-20',
    publishedAt: '2026-11-20T12:00:00Z',
  },
  {
    id: 2,
    title: 'La Lune',
    content: 'La Lune est notre satellite.\n\nSource : https://science.nasa.gov/moon/',
    articleDate: '2026-11-28',
    publishedAt: '2026-11-28T12:00:00Z',
  },
  {
    id: 3,
    title: 'Jupiter',
    content: 'Jupiter est une planète.',
    articleDate: '2026-11-21',
    publishedAt: null,
  },
]

const fetchMock = vi.fn()

beforeEach(() => {
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('Magazine astronomique', () => {
  it('affiche le chargement', () => {
    fetchMock.mockReturnValue(new Promise(() => {}))
    render(<ArticleDuJour />)
    expect(screen.getByText('Chargement des articles…')).toBeInTheDocument()
  })

  it('affiche les articles et le plus récent à la une', async () => {
    fetchMock.mockResolvedValue({ ok: true, json: async () => articles })
    render(<ArticleDuJour />)
    await screen.findByText('La Lune')
    expect(screen.getByText(/À LA UNE/)).toBeInTheDocument()
    expect(screen.getByText('Les étoiles')).toBeInTheDocument()
    expect(screen.getByText('Jupiter')).toBeInTheDocument()
  })

  it('filtre les articles', async () => {
    fetchMock.mockResolvedValue({ ok: true, json: async () => articles })
    render(<ArticleDuJour />)
    await screen.findByText('La Lune')
    fireEvent.change(screen.getByLabelText('Rechercher un article'), {
      target: { value: 'Jupiter' },
    })
    expect(screen.getByText('Jupiter')).toBeInTheDocument()
    expect(screen.queryByText('La Lune')).not.toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Rechercher un article'), {
      target: { value: 'inexistant' },
    })
    expect(screen.getByText('Aucun article trouvé.')).toBeInTheDocument()
  })

  it('ouvre un article et affiche sa source', async () => {
    fetchMock.mockResolvedValue({ ok: true, json: async () => articles })
    render(<ArticleDuJour />)
    await screen.findByText('La Lune')
    fireEvent.click(screen.getAllByRole('button', { name: /Lire l.article/ })[0])
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByRole('link')).toHaveAttribute(
      'href', 'https://science.nasa.gov/moon/'
    )
    fireEvent.click(screen.getByRole('button', { name: /^Fermer ✕$/ }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('gère une liste vide', async () => {
    fetchMock.mockResolvedValue({ ok: true, json: async () => [] })
    render(<ArticleDuJour />)
    expect(await screen.findByText('Aucun article trouvé.')).toBeInTheDocument()
  })

  it('gère une erreur du serveur', async () => {
    fetchMock.mockResolvedValue({ ok: false })
    render(<ArticleDuJour />)
    expect(await screen.findByRole('alert')).toHaveTextContent('Articles indisponibles.')
  })
})
