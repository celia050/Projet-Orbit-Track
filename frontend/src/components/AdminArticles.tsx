import { useCallback, useEffect, useState } from 'react'
import { authFetch } from '../auth/api'

type Article = {
  id: number
  title: string
  content: string
  articleDate: string
  status: string
}

function AdminArticles() {
  const [tab, setTab] = useState('DRAFT')
  const [mode, setMode] = useState('random')
  const [theme, setTheme] = useState('planets')
  const [topic, setTopic] = useState('')
  const [generating, setGenerating] = useState(false)
  const [articles, setArticles] = useState<Article[]>([])
  const [selected, setSelected] = useState<Article | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const loadDrafts = useCallback(async () => {
    try {
      const response = await authFetch('/api/admin/articles')

      if (!response.ok) {
        throw new Error('Impossible de récupérer les brouillons.')
      }

      const data = (await response.json()) as Article[]
      setArticles(data)
      setError('')
    } catch {
      setError('Erreur lors du chargement des brouillons.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    authFetch('/api/admin/articles')
      .then(async (response) => {
        if (!response.ok) {
          throw new Error('Impossible de récupérer les brouillons.')
        }

        const data = (await response.json()) as Article[]

        if (!cancelled) {
          setArticles(data)
          setError('')
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError('Erreur lors du chargement des brouillons.')
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [])

  async function saveDraft() {
    if (!selected || busy) return

    setBusy(true)
    setError('')
    setMessage('')

    try {
      const response = await authFetch(
        `/api/admin/articles/${selected.id}`,
        {
          method: 'PUT',
          body: JSON.stringify(selected),
        },
      )

      if (!response.ok) {
        throw new Error('Impossible de modifier cet article.')
      }

      setMessage('Brouillon enregistré.')
      await loadDrafts()
    } catch {
      setError('Erreur lors de la modification.')
    } finally {
      setBusy(false)
    }
  }

  async function changeStatus(action: 'publish' | 'reject') {
    if (!selected || busy) return

    setBusy(true)
    setError('')
    setMessage('')

    try {
      if (action === 'publish') {
        const saved = await authFetch(`/api/admin/articles/${selected.id}`, {method:'PUT',body:JSON.stringify(selected)})
        if (!saved.ok) throw new Error('Sauvegarde impossible')
      }
      const response = await authFetch(
        `/api/admin/articles/${selected.id}/${action}`,
        { method: 'POST' },
      )

      if (!response.ok) {
        throw new Error('Impossible de modifier le statut.')
      }

      setSelected(null)
      setMessage(
        action === 'publish'
          ? 'Article publié avec succès.'
          : 'Article rejeté.',
      )
      await loadDrafts()
    } catch {
      setError('Erreur lors du changement de statut.')
    } finally {
      setBusy(false)
    }
  }

  async function generate() {
    if (busy) return
    setBusy(true)
    setGenerating(true)
    setError('')
    setMessage('')
    try {
      const r = await authFetch('/api/admin/articles/generate', {
        method: 'POST',
        signal: AbortSignal.timeout(110000),
        body: JSON.stringify({
          mode,
          topic: mode === 'theme' ? theme : mode === 'custom' ? topic : ''
        })
      })
      if (!r.ok) {
        throw new Error(r.status === 409
          ? 'Aucun nouveau sujet disponible. Choisissez un autre mode.'
          : 'Génération impossible.')
      }
      const article = await r.json() as Article
      setTab('DRAFT')
      await loadDrafts()
      setSelected(article)
      setMessage('Brouillon généré. Vérifiez son contenu avant publication.')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Génération impossible.')
    } finally {
      setBusy(false)
      setGenerating(false)
    }
  }
  return (
    <section className="admin-articles">
      <span className="events-eyebrow">ESPACE ÉDITORIAL</span>
      <h1>Gestion des articles</h1>
      <p>Générez, vérifiez et publiez les découvertes astronomiques.</p>

      <div className="form-card ai-generation-card">
        <h2>✦ Générer un article avec l'IA</h2>
        <p>Assistant éditorial Orbit Track · Ollama</p>
        <label>Mode de génération
          <select value={mode} disabled={busy}
            onChange={e => setMode(e.target.value)}>
            <option value="random">Sujet aléatoire</option>
            <option value="theme">Par thématique</option>
            <option value="event">Phénomène réel à venir</option>
            <option value="custom">Sujet personnalisé</option>
          </select>
        </label>

        {mode === 'theme' && <label>Thématique
          <select value={theme} disabled={busy}
            onChange={e => setTheme(e.target.value)}>
            <option value="planets">Planètes et système solaire</option>
            <option value="stars">Étoiles et constellations</option>
            <option value="galaxies">Galaxies et nébuleuses</option>
            <option value="blackholes">Trous noirs</option>
            <option value="moon">Lune et éclipses</option>
            <option value="space">Exploration spatiale</option>
            <option value="exo">Exoplanètes</option>
            <option value="comets">Comètes et astéroïdes</option>
          </select>
        </label>}

        {mode === 'custom' && <label>Sujet souhaité
          <input value={topic} maxLength={200} disabled={busy}
            onChange={e => setTopic(e.target.value)}
            placeholder="Pourquoi le ciel est-il noir dans l'espace ?"/>
        </label>}

        <p className="ai-validation-note">
          Validation humaine obligatoire avant publication.
        </p>

        <button className="primary"
          disabled={busy || (mode === 'custom' && !topic.trim())}
          onClick={() => void generate()}>
          {generating ? "L'IA rédige votre article…" : '✦ Générer le brouillon'}
        </button>

        {generating && <div className="ai-progress" role="status">
          <div className="ai-progress-track"><span/></div>
          <p>Rédaction en cours. Cela peut prendre plusieurs dizaines de secondes.</p>
        </div>}
      </div>
      <div className="map-actions">{['DRAFT','PUBLISHED','REJECTED'].map((status,i)=><button key={status} aria-pressed={tab===status} onClick={()=>{setTab(status);setSelected(null)}}>{['Brouillons','Publiés','Rejetés'][i]} ({articles.filter(a=>a.status===status).length})</button>)}</div>

      {loading && <p>Chargement des brouillons...</p>}
      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}

      {!loading && articles.filter(a=>a.status===tab).length === 0 && (
        <p>Aucun article dans cette catégorie.</p>
      )}

      <h3>{tab==='DRAFT'?'Brouillons en attente':tab==='PUBLISHED'?'Articles publiés':'Articles rejetés'}</h3>

      {articles.filter(a=>a.status===tab).map((article) => (
        <div key={article.id} className="draft-row">
          <div>
            <strong>{article.title}</strong>
            <p>{new Date(article.articleDate + 'T12:00:00').toLocaleDateString('fr-FR')}</p>
          </div>
          {' — '}
          {tab==='DRAFT' && <button
            type="button"
            disabled={busy}
            onClick={() => {
              setSelected({ ...article })
              setMessage('')
            }}
          >
            Modifier / Valider
          </button>}
        </div>
      ))}

      {selected && (
        <div className="article-editor">
          <h3>Modifier l'article #{selected.id}</h3>

          <label htmlFor="article-title">Titre</label>
          <input
            id="article-title"
            value={selected.title}
            onChange={(event) =>
              setSelected({ ...selected, title: event.target.value })
            }
          />

          <label htmlFor="article-content">Contenu</label>
          <textarea
            id="article-content"
            rows={8}
            value={selected.content}
            onChange={(event) =>
              setSelected({ ...selected, content: event.target.value })
            }
          />

          <button type="button" className="primary" disabled={busy} onClick={saveDraft}>
            Enregistrer
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={() => changeStatus('publish')}
          >
            Publier
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={() => changeStatus('reject')}
          >
            Rejeter
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={() => setSelected(null)}
          >
            Annuler
          </button>
        </div>
      )}
    </section>
  )
}

export default AdminArticles