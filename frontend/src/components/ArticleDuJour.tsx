import { useEffect, useState } from 'react'
import { Planet, Star, Moon, Sparkle, ArrowRight, MagnifyingGlass } from '@phosphor-icons/react'

type Article = {
  id: number
  title: string
  content: string
  articleDate: string
  publishedAt: string | null
}

function formatDate(article: Article) {
  return new Date(article.publishedAt || article.articleDate)
    .toLocaleDateString('fr-FR', { dateStyle: 'long', timeZone: 'Europe/Paris' })
}

function illustration(article: Article) {
  const text = article.title.toLowerCase()
  if (text.includes('lune')) return Moon
  if (text.includes('étoile') || text.includes('galaxie')) return Star
  return Planet
}

function excerpt(content: string) {
  const text = content.split('\n\n')[0]
  return text.length > 180 ? text.slice(0, 180) + '…' : text
}

export default function ArticleDuJour() {
  const [articles, setArticles] = useState<Article[] | null>(null)
  const [error, setError] = useState(false)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Article | null>(null)

  useEffect(() => {
    fetch('/api/articles')
      .then(async r => {
        if (!r.ok) throw new Error()
        setArticles(await r.json() as Article[])
      })
      .catch(() => setError(true))
  }, [])

  if (error) return <p role="alert">Articles indisponibles.</p>
  if (!articles) return <p>Chargement des articles…</p>

  const sorted = [...articles].sort((a, b) =>
    (b.publishedAt || b.articleDate)
      .localeCompare(a.publishedAt || a.articleDate) || b.id - a.id
  )

  const filtered = sorted.filter(a =>
    `${a.title} ${a.content}`.toLowerCase().includes(query.toLowerCase())
  )

  return <section className="page magazine-page">
    <span className="events-eyebrow">CULTURE & DÉCOUVERTES</span>
    <h1>Explorez les secrets de l'univers</h1>
    <p>Découvrez les phénomènes célestes et les curiosités du cosmos.</p>

    <div className="magazine-search">
      <MagnifyingGlass size={22}/>
      <input aria-label="Rechercher un article"
        placeholder="Rechercher un article..."
        value={query} onChange={e => setQuery(e.target.value)}/>
    </div>

    {!filtered.length && <p>Aucun article trouvé.</p>}

    {filtered.map((article, index) => {
      const Illustration = illustration(article)
      return <article key={article.id}
        className={`magazine-card ${index === 0 ? 'magazine-featured' : ''}`}>
        <div className="magazine-art">
          <Illustration size={index === 0 ? 150 : 80} weight="duotone"/>
          <Sparkle className="magazine-sparkle" size={28}/>
        </div>
        <div className="magazine-card-content">
          <small>{index === 0 ? 'À LA UNE · ' : ''}{formatDate(article)}</small>
          <h2>{article.title}</h2>
          <p>{excerpt(article.content)}</p>
          <button className="primary" onClick={() => setSelected(article)}>
            Lire l'article <ArrowRight size={18}/>
          </button>
        </div>
      </article>
    })}

    {selected && <div className="magazine-backdrop">
        <button type="button" className="magazine-backdrop-close"
          aria-label="Fermer la fenêtre de lecture"
          onClick={() => setSelected(null)}/>
      <article className="magazine-reader" role="dialog" aria-modal="true"
        aria-label={selected.title}>
        <button onClick={() => setSelected(null)}>Fermer ✕</button>
        <small>{formatDate(selected)}</small>
        <h1>{selected.title}</h1>
        <div className="magazine-full-content">
          {selected.content.split(/(https?:\/\/[^\s]+)/g).map((part, i) =>
            /^https?:\/\//.test(part)
              ? <a key={i} href={part} target="_blank" rel="noopener noreferrer">{part}</a>
              : <span key={i}>{part}</span>
          )}
        </div>
      </article>
    </div>}
  </section>
}
