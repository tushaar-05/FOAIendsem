import { motion } from 'framer-motion'
import { Activity, Radio, Users } from 'lucide-react'
import { useDashboard } from '../context/useDashboard'
import { formatCoordinate } from '../utils/geo'

export function HeroTelemetry() {
  const { iss, people, news } = useDashboard()

  return (
    <section className="hero-grid" id="top">
      <motion.div className="hero-copy" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <span className="eyebrow">Live orbital situational awareness</span>
        <h1>Real-time ISS tracking with live global news intelligence.</h1>
        <p>
          A calm command center for orbital telemetry, astronaut presence, and current headlines, tuned for clarity over noise.
        </p>
      </motion.div>

      <motion.div className="orbital-card" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}>
        <div className="orbit-visual" aria-hidden="true">
          <span className="planet" />
          <span className="orbit-ring ring-a" />
          <span className="orbit-ring ring-b" />
          <span className="satellite-dot" />
        </div>
        <div className="hero-stats">
          <Metric icon={<Radio size={16} />} label="ISS Latitude" value={formatCoordinate(iss.latitude, 'lat')} />
          <Metric icon={<Activity size={16} />} label="ISS Speed" value={`${Math.round(iss.speed || 0).toLocaleString()} km/h`} />
          <Metric icon={<Users size={16} />} label="Crew In Space" value={people.number || 'Syncing'} />
          <Metric icon={<Radio size={16} />} label="Loaded Articles" value={news.articles.length} />
        </div>
      </motion.div>
    </section>
  )
}

function Metric({ icon, label, value }) {
  return (
    <div className="metric-tile">
      <span>{icon}</span>
      <small>{label}</small>
      <strong>{value}</strong>
    </div>
  )
}
