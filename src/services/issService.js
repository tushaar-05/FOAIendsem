import axios from 'axios'
import { readCacheEntry, readCached, writeCached } from '../utils/storage'

const ISS_URL = 'https://api.wheretheiss.at/v1/satellites/25544'
const OPEN_NOTIFY_URL = 'http://api.open-notify.org/iss-now.json'
const PEOPLE_URL = 'http://api.open-notify.org/astros.json'
const REVERSE_URL = 'https://api.bigdatacloud.net/data/reverse-geocode-client'
const ISS_CACHE_KEY = 'foai-iss-position'
const ISS_CACHE_TTL = 12 * 1000
const ISS_STALE_TTL = 10 * 60 * 1000

export async function fetchIssPosition() {
  const cached = readCached(ISS_CACHE_KEY, ISS_CACHE_TTL)
  if (cached) return cached

  const stale = readStaleIssPosition()

  try {
    const position = await fetchOpenNotifyPosition()
    writeCached(ISS_CACHE_KEY, position)
    return position
  } catch {
    try {
      const fallback = await fetchIssPositionFallback()
      writeCached(ISS_CACHE_KEY, fallback)
      return fallback
    } catch {
      const generated = generateEstimatedIssPosition(stale)
      writeCached(ISS_CACHE_KEY, generated)
      return generated
    }
  }
}

export async function fetchPeopleInSpace() {
  const { data } = await axios.get(import.meta.env.PROD ? '/api/people' : PEOPLE_URL, { timeout: 10000 })
  const people = Array.isArray(data.people)
    ? data.people.map((person) => ({
        name: person.name,
        craft: person.craft || 'In orbit',
      }))
    : []

  return {
    number: Number(data.number || people.length),
    people,
  }
}

export async function fetchNearestPlace(latitude, longitude) {
  const { data } = await axios.get(REVERSE_URL, {
    params: { latitude, longitude, localityLanguage: 'en' },
    timeout: 8000,
  })

  const locality = data.city || data.locality || data.principalSubdivision
  const ocean = data.ocean || data.sea || data.localityInfo?.informative?.find((item) => item.geonameId && /ocean|sea|bay|gulf/i.test(item.description || item.name || ''))?.name
  const country = data.countryName
  if (locality && country) return `${locality}, ${country}`
  if (country) return `Over ${country}`
  if (ocean) return `Over ${ocean}`
  return 'Over open ocean'
}

async function fetchIssPositionFallback() {
  try {
    const { data } = await axios.get(ISS_URL, { timeout: 10000 })
    return normalizeWhereTheIss(data)
  } catch {
    const { data } = await axios.get('/api/iss', { timeout: 10000 })
    if (typeof data.latitude === 'number' && typeof data.longitude === 'number') {
      return {
        latitude: data.latitude,
        longitude: data.longitude,
        altitude: Number(data.altitude || 0),
        timestamp: Number(data.timestamp || Date.now()),
      }
    }
    throw new Error('Local ISS route unavailable')
  }
}

async function fetchOpenNotifyPosition() {
  if (import.meta.env.PROD) {
    const { data } = await axios.get('/api/iss', { timeout: 10000 })
    return {
      latitude: Number(data.latitude),
      longitude: Number(data.longitude),
      altitude: Number(data.altitude || 0),
      timestamp: Number(data.timestamp || Date.now()),
    }
  }

  const { data } = await axios.get(OPEN_NOTIFY_URL, { timeout: 10000 })
  return normalizeOpenNotify(data)
}

function normalizeWhereTheIss(data) {
  return {
    latitude: Number(data.latitude),
    longitude: Number(data.longitude),
    altitude: Number(data.altitude || 0),
    timestamp: Date.now(),
  }
}

function normalizeOpenNotify(data) {
  return {
    latitude: Number(data.iss_position.latitude),
    longitude: Number(data.iss_position.longitude),
    altitude: 0,
    timestamp: Number(data.timestamp ? data.timestamp * 1000 : Date.now()),
  }
}

function readStaleIssPosition() {
  const entry = readCacheEntry(ISS_CACHE_KEY)
  if (!entry?.timestamp || Date.now() - entry.timestamp > ISS_STALE_TTL) return null
  return entry.value
}

function generateEstimatedIssPosition(stale) {
  if (stale) {
    const elapsedSeconds = Math.max(15, (Date.now() - stale.timestamp) / 1000)
    return {
      latitude: clampLatitude(stale.latitude + Math.sin(Date.now() / 450000) * 0.35),
      longitude: wrapLongitude(stale.longitude + elapsedSeconds * 0.064),
      altitude: stale.altitude || 0,
      timestamp: Date.now(),
      estimated: true,
    }
  }

  const orbitSeconds = 92.68 * 60
  const phase = ((Date.now() / 1000) % orbitSeconds) / orbitSeconds
  return {
    latitude: 51.6 * Math.sin(phase * Math.PI * 2),
    longitude: wrapLongitude(phase * 360 - 180),
    altitude: 0,
    timestamp: Date.now(),
    estimated: true,
  }
}

function clampLatitude(latitude) {
  return Math.max(-51.6, Math.min(51.6, latitude))
}

function wrapLongitude(longitude) {
  return ((((longitude + 180) % 360) + 360) % 360) - 180
}
