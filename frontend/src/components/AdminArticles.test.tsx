// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import AdminArticles from './AdminArticles'
import { authFetch } from '../auth/api'

vi.mock('../auth/api', () => ({ authFetch: vi.fn() }))

const api = vi.mocked(authFetch)
const draft = {
  id: 1,
  title: 'Les trous noirs',
  content: 'Article scientifique de test.',
  articleDate: '2026-11-28',
  status: 'DRAFT',
}

function response(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status })
}

beforeEach(() => {
  api.mockReset()
  api.mockResolvedValue(response([draft]))
})

afterEach(cleanup)

describe('Administration des articles', () => {
  it('affiche les brouillons', async () => {
    render(<AdminArticles />)
    expect(await screen.findByText(draft.title)).toBeInTheDocument()
  })

  it.each([
    ['random', ''],
    ['theme', 'blackholes'],
    ['event', ''],
    ['custom', 'Les aurores boréales'],
  ])('génère un article en mode %s', async (mode, topic) => {
    api.mockImplementation(async (path) =>
      path.endsWith('/generate') ? response(draft, 201) : response([draft])
    )

    render(<AdminArticles />)
    await screen.findByText(draft.title)

    fireEvent.change(screen.getByLabelText('Mode de génération'), {
      target: { value: mode },
    })

    if (mode === 'theme') {
      fireEvent.change(screen.getByLabelText('Thématique'), {
        target: { value: topic },
      })
    }

    if (mode === 'custom') {
      fireEvent.change(screen.getByLabelText('Sujet souhaité'), {
        target: { value: topic },
      })
    }

    fireEvent.click(screen.getByRole('button', { name: /Générer le brouillon/ }))

    await screen.findByLabelText('Contenu')
    expect(api).toHaveBeenCalledWith(
      '/api/admin/articles/generate',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ mode, topic }),
      })
    )
  })

  it('refuse un sujet personnalisé vide', async () => {
    render(<AdminArticles />)
    await screen.findByText(draft.title)
    fireEvent.change(screen.getByLabelText('Mode de génération'), {
      target: { value: 'custom' },
    })
    expect(screen.getByRole('button', { name: /Générer le brouillon/ })).toBeDisabled()
  })

  it('affiche une erreur lorsque les sujets sont épuisés', async () => {
    api.mockImplementation(async path =>
      path.endsWith('/generate') ? response({}, 409) : response([draft])
    )
    render(<AdminArticles />)
    await screen.findByText(draft.title)
    fireEvent.click(screen.getByRole('button', { name: /Générer le brouillon/ }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Aucun nouveau sujet')
  })

  it('enregistre un brouillon modifié', async () => {
    render(<AdminArticles />)
    fireEvent.click(await screen.findByText('Modifier / Valider'))
    fireEvent.change(screen.getByLabelText('Titre'), {
      target: { value: 'Nouveau titre' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))
    expect(await screen.findByRole('status')).toHaveTextContent('Brouillon enregistré')
  })

  it.each([
    ['Publier', 'publish'],
    ['Rejeter', 'reject'],
  ])('permet de %s un article', async (label, action) => {
    render(<AdminArticles />)
    fireEvent.click(await screen.findByText('Modifier / Valider'))
    fireEvent.click(screen.getByRole('button', { name: label }))
    await waitFor(() => {
      expect(api).toHaveBeenCalledWith(
        `/api/admin/articles/1/${action}`, { method: 'POST' }
      )
    })
  })

  it('affiche les articles publiés', async () => {
    render(<AdminArticles />)
    await screen.findByText(draft.title)
    fireEvent.click(screen.getByRole('button', { name: /Publiés/ }))
    expect(screen.getByText('Aucun article dans cette catégorie.')).toBeInTheDocument()
  })

  it('gère une erreur de chargement', async () => {
    api.mockResolvedValue(response({}, 500))
    render(<AdminArticles />)
    expect(await screen.findByRole('alert')).toBeInTheDocument()
  })
})
