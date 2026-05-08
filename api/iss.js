const PRIMARY_URL = 'http://api.open-notify.org/iss-now.json'
const FALLBACK_URL = 'https://api.wheretheiss.at/v1/satellites/25544'

export default async function handler(_request, response) {
  try {
    const primary = await fetch(PRIMARY_URL)
    const data = await primary.json()
    if (primary.ok) {
      return response.status(200).json({
        latitude: Number(data.iss_position.latitude),
        longitude: Number(data.iss_position.longitude),
        altitude: 0,
        timestamp: Number(data.timestamp ? data.timestamp * 1000 : Date.now()),
      })
    }
  } catch {
    // Fall through to wheretheiss.at.
  }

  try {
    const fallback = await fetch(FALLBACK_URL)
    const data = await fallback.json()
    if (!fallback.ok) return response.status(fallback.status).json(data)
    return response.status(200).json({
      latitude: Number(data.latitude),
      longitude: Number(data.longitude),
      altitude: Number(data.altitude || 0),
      timestamp: Date.now(),
    })
  } catch (error) {
    return response.status(502).json({ error: error.message || 'ISS location request failed.' })
  }
}
