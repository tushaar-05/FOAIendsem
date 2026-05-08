import axios from 'axios'
import { readCacheEntry, readCached, readStorage, writeCached, writeStorage } from '../utils/storage'

const NEWS_CACHE_TTL = 15 * 60 * 1000
const NEWS_STALE_TTL = 12 * 60 * 60 * 1000
const RATE_LIMIT_COOLDOWN = 20 * 60 * 1000
const CACHE_PREFIX = 'foai-news-cache:'
const RATE_LIMIT_KEY = 'foai-news-rate-limit'

export const NEWS_CATEGORIES = ['general', 'technology', 'science', 'business']

export async function fetchNews({ keyword = '', category = 'general', force = false } = {}) {
  const cacheKey = `${CACHE_PREFIX}world:${category}:${keyword || 'latest'}`
  const rateLimit = readStorage(RATE_LIMIT_KEY, null)
  const stale = readStaleCache(cacheKey)

  if (!force) {
    const cached = readCached(cacheKey, NEWS_CACHE_TTL)
    if (cached) return { ...cached, cached: true }
  }

  if (rateLimit?.until && Date.now() < rateLimit.until) {
    if (stale) return { ...stale, cached: true, stale: true }
    throw new Error('World News API is rate-limited right now. Please wait a few minutes before refreshing.')
  }

  try {
    const { data } = await axios.get('/api/news', {
      params: { keyword, category },
      timeout: 12000,
    })
    if (!Array.isArray(data.news)) throw new Error('Local API route is unavailable in this dev server.')
    const normalized = normalizeArticles(data.news, category)
    const payload = { articles: normalized, category, keyword, cached: false }
    writeCached(cacheKey, payload)
    return payload
  } catch (serverError) {
    const direct = await fetchNewsDirect({ keyword, category }).catch((error) => {
      if (isRateLimit(error)) {
        writeStorage(RATE_LIMIT_KEY, { until: Date.now() + RATE_LIMIT_COOLDOWN })
        if (stale) return stale.articles
        throw new Error('World News API rate limit reached. Cached news will appear here once available.')
      }
      if (stale) return stale.articles
      throw error
    })
    const payload = { articles: direct, category, keyword, cached: false }
    writeCached(cacheKey, payload)
    if (serverError?.message?.includes('dev server')) payload.cached = false
    return payload
  }
}

async function fetchNewsDirect({ keyword, category }) {
  const apiKey = import.meta.env.VITE_WORLD_NEWS_API_KEY
  if (!apiKey) {
    throw new Error('Missing VITE_WORLD_NEWS_API_KEY. Add it to .env.local or Vercel environment variables.')
  }

  const params = {
    language: 'en',
    'source-countries': 'us',
    sort: 'publish-time',
    'sort-direction': 'desc',
    number: 12,
    'api-key': apiKey,
  }

  if (keyword) params.text = keyword
  if (!keyword && category && category !== 'general') params.categories = category

  const { data } = await axios.get('https://api.worldnewsapi.com/search-news', { params, timeout: 12000 })
  return normalizeArticles(data.news, category)
}

function readStaleCache(cacheKey) {
  const entry = readCacheEntry(cacheKey)
  if (!entry?.timestamp || Date.now() - entry.timestamp > NEWS_STALE_TTL) return null
  return entry.value
}

function isRateLimit(error) {
  return error?.response?.status === 429 || String(error?.message || '').includes('429')
}

function normalizeArticles(articles = [], category) {
  return articles
    .filter((article) => article?.title && article.title !== '[Removed]')
    .slice(0, 12)
    .map((article, index) => ({
      id: `${category}-${article.id || article.publish_date || index}-${index}`,
      title: article.title,
      source: getSource(article),
      author: Array.isArray(article.authors) && article.authors.length ? article.authors.join(', ') : 'News desk',
      publishedAt: article.publish_date,
      image: article.image,
      description: article.summary || article.text?.slice(0, 180) || 'No summary was provided by the source.',
      url: article.url,
      category: article.category || category,
    }))
}

function getSource(article) {
  try {
    return new URL(article.url).hostname.replace(/^www\./, '')
  } catch {
    return article.source_country ? article.source_country.toUpperCase() : 'World News'
  }
}
