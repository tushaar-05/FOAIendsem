export default async function handler(request, response) {
  const apiKey = process.env.WORLD_NEWS_API_KEY || process.env.VITE_WORLD_NEWS_API_KEY
  if (!apiKey) {
    return response.status(400).json({ error: 'Missing WORLD_NEWS_API_KEY or VITE_WORLD_NEWS_API_KEY.' })
  }

  const { keyword = '', category = 'general' } = request.query
  const url = new URL('https://api.worldnewsapi.com/search-news')
  const params = {
    language: 'en',
    'source-countries': 'us',
    sort: 'publish-time',
    'sort-direction': 'desc',
    number: '12',
    'api-key': apiKey,
  }

  if (keyword) params.text = keyword
  if (!keyword && category && category !== 'general') params.categories = category

  Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, value))

  try {
    const upstream = await fetch(url)
    const data = await upstream.json()
    if (!upstream.ok) return response.status(upstream.status).json(data)
    return response.status(200).json(data)
  } catch (error) {
    return response.status(502).json({ error: error.message || 'World News API request failed.' })
  }
}
