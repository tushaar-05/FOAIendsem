const PEOPLE_URL = 'http://api.open-notify.org/astros.json'

export default async function handler(_request, response) {
  try {
    const upstream = await fetch(PEOPLE_URL)
    const data = await upstream.json()
    if (!upstream.ok) return response.status(upstream.status).json(data)
    return response.status(200).json(data)
  } catch (error) {
    return response.status(502).json({ error: error.message || 'People in space request failed.' })
  }
}
