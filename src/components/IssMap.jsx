import { divIcon } from 'leaflet'
import { MapContainer, Marker, Polyline, Popup, TileLayer, Tooltip, useMap } from 'react-leaflet'
import { useEffect } from 'react'
import { useDashboard } from '../context/useDashboard'

const issIcon = divIcon({
  className: 'iss-marker',
  html: '<span class="iss-marker-core"></span><span class="iss-marker-pulse"></span>',
  iconSize: [38, 38],
  iconAnchor: [19, 19],
})

export function IssMap() {
  const { iss } = useDashboard()
  const center = [iss.latitude || 0, iss.longitude || 0]
  const path = iss.positions.map((point) => [point.latitude, point.longitude])

  return (
    <div className="map-shell">
      <MapContainer center={center} zoom={3} minZoom={2} maxZoom={7} scrollWheelZoom className="iss-map">
        <TileLayer
          attribution='&copy; <a href="https://carto.com/">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />
        <MapFollower center={center} />
        {path.length > 1 && <Polyline positions={path} pathOptions={{ color: '#5eead4', weight: 3, opacity: 0.82 }} />}
        <Marker position={center} icon={issIcon}>
          <Tooltip direction="top" offset={[0, -18]} opacity={1} className="map-tooltip">
            ISS live position
          </Tooltip>
          <Popup className="map-popup">
            <strong>International Space Station</strong>
            <span>{iss.locationName}</span>
            <small>{iss.latitude.toFixed(4)}, {iss.longitude.toFixed(4)}</small>
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  )
}

function MapFollower({ center }) {
  const map = useMap()
  useEffect(() => {
    map.flyTo(center, Math.max(map.getZoom(), 3), { duration: 1.2 })
  }, [center, map])
  return null
}
