import { formatDistanceToNowStrict } from 'date-fns'
import { motion } from 'framer-motion'
import { ExternalLink, RefreshCcw, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { GlassPanel } from './GlassPanel'
import { Skeleton } from './Skeleton'
import { useDashboard } from '../context/useDashboard'

export function NewsSection() {
  const { news, categories, selectedCategory, setSelectedCategory, refreshNews } = useDashboard()
  const [keyword, setKeyword] = useState('')
  const [sourceSort, setSourceSort] = useState('all')

  const sources = useMemo(
    () => ['all', ...Array.from(new Set(news.articles.map((article) => article.source))).sort()],
    [news.articles],
  )
  const visibleArticles = useMemo(() => {
    const filtered = sourceSort === 'all' ? news.articles : news.articles.filter((article) => article.source === sourceSort)
    return [...filtered].sort((a, b) => a.source.localeCompare(b.source))
  }, [news.articles, sourceSort])

  const submitSearch = (event) => {
    event.preventDefault()
    refreshNews({ keyword: keyword.trim(), category: selectedCategory, force: true })
  }

  return (
    <section className="news-section" id="news">
      <div className="section-heading">
        <span className="eyebrow">News intelligence</span>
        <h2>Latest World News articles</h2>
      </div>

      <GlassPanel className="news-controls">
        <form className="search-box" onSubmit={submitSearch}>
          <Search size={18} />
          <input value={keyword} onChange={(event) => setKeyword(event.target.value)} placeholder="Search mission, market, science..." />
          <button type="submit">Search</button>
        </form>
        <div className="control-cluster">
          <select value={sourceSort} onChange={(event) => setSourceSort(event.target.value)} aria-label="Sort news by source">
            {sources.map((source) => <option key={source} value={source}>{source === 'all' ? 'All sources' : source}</option>)}
          </select>
          <button className="text-button" type="button" onClick={() => refreshNews({ category: selectedCategory, keyword: news.keyword, force: true })}>
            <RefreshCcw size={16} /> Refresh
          </button>
        </div>
        <div className="category-tabs">
          {categories.map((category) => (
            <button
              key={category}
              className={category === selectedCategory ? 'active' : ''}
              type="button"
              onClick={() => {
                setSelectedCategory(category)
                refreshNews({ category, keyword: '', force: true })
              }}
            >
              {category}
            </button>
          ))}
        </div>
      </GlassPanel>

      {news.error && (
        <div className="error-box wide">
          <span>{news.error}</span>
          <button type="button" onClick={() => refreshNews({ category: selectedCategory, force: true })}>Retry</button>
        </div>
      )}

      <div className="news-grid">
        {news.loading
          ? Array.from({ length: 6 }).map((_, index) => (
              <GlassPanel key={index} className="article-card"><Skeleton lines={5} /></GlassPanel>
            ))
          : visibleArticles.slice(0, 12).map((article, index) => (
              <motion.article
                className="article-card glass-panel"
                key={article.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.035 }}
              >
                <div className="article-image">
                  {article.image ? <img src={article.image} alt="" loading="lazy" /> : <span>{article.source.slice(0, 2)}</span>}
                </div>
                <div className="article-body">
                  <div className="article-meta">
                    <span>{article.source}</span>
                    <span>{formatDate(article.publishedAt)}</span>
                  </div>
                  <h3>{article.title}</h3>
                  <p>{article.description}</p>
                  <div className="article-footer">
                    <small>{article.author}</small>
                    <a href={article.url} target="_blank" rel="noreferrer">
                      Read More <ExternalLink size={14} />
                    </a>
                  </div>
                </div>
              </motion.article>
            ))}
      </div>
    </section>
  )
}

function formatDate(date) {
  if (!date) return 'Recently'
  try {
    return `${formatDistanceToNowStrict(new Date(date))} ago`
  } catch {
    return 'Recently'
  }
}
