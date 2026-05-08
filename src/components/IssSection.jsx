import { LocateFixed, RefreshCcw, Route, Satellite, Timer, Users } from 'lucide-react'
import { GlassPanel } from './GlassPanel'
import { IssMap } from './IssMap'
import { Skeleton } from './Skeleton'
import { useDashboard } from '../context/useDashboard'
import { formatCoordinate } from '../utils/geo'

export function IssSection() {
  const { iss, people, refreshIss, refreshPeople } = useDashboard()

  return (
    <section className="section-grid" id="iss">
      <div className="section-heading">
        <span className="eyebrow">Orbital telemetry</span>
        <h2>ISS live tracking</h2>
      </div>

      <GlassPanel className="map-panel">
        <div className="panel-title-row">
          <div>
            <h3>Ground Track</h3>
            <p>{iss.locationName}</p>
          </div>
          <button className="text-button" type="button" onClick={() => refreshIss()}>
            <RefreshCcw size={16} /> Refresh
          </button>
        </div>
        <IssMap />
      </GlassPanel>

      <div className="telemetry-column">
        <GlassPanel className="data-grid-panel">
          <DataTile icon={<Satellite />} label="Latitude" value={formatCoordinate(iss.latitude, 'lat')} />
          <DataTile icon={<Satellite />} label="Longitude" value={formatCoordinate(iss.longitude, 'lon')} />
          <DataTile icon={<Timer />} label="Speed" value={`${Math.round(iss.speed || 0).toLocaleString()} km/h`} />
          <DataTile icon={<Route />} label="Tracked Positions" value={`${iss.positions.length} / 15`} />
          <DataTile icon={<LocateFixed />} label="Nearest Place" value={iss.locationName} className="location-tile" />
        </GlassPanel>

        <GlassPanel className="people-panel">
          <div className="panel-title-row">
            <div>
              <h3>People In Space</h3>
              <p>{people.number || 0} humans currently listed</p>
            </div>
            <button className="icon-button" type="button" onClick={refreshPeople} aria-label="Refresh astronaut roster">
              <RefreshCcw size={16} />
            </button>
          </div>
          {people.loading ? (
            <Skeleton lines={4} />
          ) : people.error ? (
            <div className="error-box">
              <span>{people.error}</span>
              <button type="button" onClick={refreshPeople}>Retry</button>
            </div>
          ) : (
            <div className="crew-list">
              {people.people.map((person) => (
                <div key={person.name} className="crew-row">
                  <span><Users size={15} /></span>
                  <strong>{person.name}</strong>
                  <small>{person.craft}</small>
                </div>
              ))}
            </div>
          )}
        </GlassPanel>
      </div>
    </section>
  )
}

function DataTile({ icon, label, value, className = '' }) {
  return (
    <div className={`data-tile ${className}`}>
      <span>{icon}</span>
      <small>{label}</small>
      <strong>{value}</strong>
    </div>
  )
}
