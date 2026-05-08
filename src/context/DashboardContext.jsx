import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { DashboardContext } from './dashboardContext'
import { calculateSpeedKmh } from '../utils/geo'
import { readStorage, writeStorage } from '../utils/storage'
import { fetchIssPosition, fetchNearestPlace, fetchPeopleInSpace } from '../services/issService'
import { NEWS_CATEGORIES, fetchNews } from '../services/newsService'

const initialIss = {
  latitude: 0,
  longitude: 0,
  speed: 0,
  locationName: 'Waiting for orbital lock',
  positions: [],
  speedHistory: [],
  updatedAt: null,
}

export function DashboardProvider({ children }) {
  const [theme, setTheme] = useState(() => readStorage('foai-theme', 'dark'))
  const [iss, setIss] = useState(initialIss)
  const [people, setPeople] = useState({ number: 0, people: [], loading: true, error: '' })
  const [news, setNews] = useState({
    articles: [],
    category: 'general',
    keyword: '',
    loading: true,
    error: '',
    cached: false,
  })
  const [selectedCategory, setSelectedCategory] = useState('general')
  const didInit = useRef(false)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    writeStorage('foai-theme', theme)
  }, [theme])

  const refreshIss = useCallback(async ({ silent = false } = {}) => {
    try {
      const current = await fetchIssPosition()
      let nextIss
      setIss((previousState) => {
        const previousPosition = previousState.positions.at(-1)
        const speed = calculateSpeedKmh(previousPosition, current)
        const nextPositions = [...previousState.positions, current].slice(-15)
        const speedPoint = {
          time: new Date(current.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          speed: Math.round(speed),
        }

        nextIss = {
          ...previousState,
          latitude: current.latitude,
          longitude: current.longitude,
          speed,
          positions: nextPositions,
          speedHistory: [...previousState.speedHistory, speedPoint].slice(-30),
          updatedAt: current.timestamp,
        }
        return nextIss
      })

      fetchNearestPlace(current.latitude, current.longitude)
        .then((locationName) => setIss((state) => ({ ...state, locationName })))
        .catch(() => setIss((state) => ({ ...state, locationName: 'Remote orbital ground track' })))

      if (!silent) toast.success('ISS telemetry refreshed')
    } catch (error) {
      toast.error(error.message || 'Unable to refresh ISS telemetry')
    }
  }, [])

  const refreshPeople = useCallback(async () => {
    setPeople((state) => ({ ...state, loading: true, error: '' }))
    try {
      const data = await fetchPeopleInSpace()
      setPeople({ ...data, loading: false, error: '' })
    } catch (error) {
      setPeople((state) => ({
        ...state,
        loading: false,
        error: error.message || 'Unable to load astronaut roster.',
      }))
    }
  }, [])

  const refreshNews = useCallback(async ({ keyword = '', category = selectedCategory, force = false } = {}) => {
    setNews((state) => ({ ...state, loading: true, error: '', keyword, category }))
    try {
      const data = await fetchNews({ keyword, category, force })
      setNews({ ...data, loading: false, error: '' })
      if (force) toast.success(`${category} news refreshed`)
    } catch (error) {
      setNews((state) => ({
        ...state,
        loading: false,
        error: error.message || 'Unable to load World News API articles.',
      }))
      toast.error('News feed needs an API key')
    }
  }, [selectedCategory])

  useEffect(() => {
    if (didInit.current) return
    didInit.current = true
    refreshIss({ silent: true })
    refreshPeople()
    refreshNews({ category: selectedCategory })
  }, [refreshIss, refreshPeople, refreshNews, selectedCategory])

  useEffect(() => {
    const timer = window.setInterval(() => refreshIss({ silent: true }), 15000)
    return () => window.clearInterval(timer)
  }, [refreshIss])

  const value = useMemo(
    () => ({
      iss,
      people,
      news,
      theme,
      selectedCategory,
      categories: NEWS_CATEGORIES,
      setTheme,
      setSelectedCategory,
      refreshIss,
      refreshPeople,
      refreshNews,
    }),
    [iss, people, news, theme, selectedCategory, refreshIss, refreshPeople, refreshNews],
  )

  return <DashboardContext.Provider value={value}>{children}</DashboardContext.Provider>
}
