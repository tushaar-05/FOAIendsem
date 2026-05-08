const EARTH_RADIUS_KM = 6371

export function haversineDistanceKm(a, b) {
  if (!a || !b) return 0
  const dLat = toRad(b.latitude - a.latitude)
  const dLon = toRad(b.longitude - a.longitude)
  const lat1 = toRad(a.latitude)
  const lat2 = toRad(b.latitude)
  const sinLat = Math.sin(dLat / 2)
  const sinLon = Math.sin(dLon / 2)
  const h = sinLat * sinLat + Math.cos(lat1) * Math.cos(lat2) * sinLon * sinLon
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)))
}

export function calculateSpeedKmh(previous, current) {
  if (!previous || !current || previous.timestamp === current.timestamp) return 0
  const hours = Math.abs(current.timestamp - previous.timestamp) / 1000 / 60 / 60
  if (!hours) return 0
  return haversineDistanceKm(previous, current) / hours
}

export function formatCoordinate(value, axis) {
  const direction = axis === 'lat' ? (value >= 0 ? 'N' : 'S') : value >= 0 ? 'E' : 'W'
  return `${Math.abs(value).toFixed(4)} deg ${direction}`
}

function toRad(value) {
  return (value * Math.PI) / 180
}
