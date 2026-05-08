import { CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { GlassPanel } from '../components/GlassPanel'
import { useDashboard } from '../context/useDashboard'

const COLORS = ['#e35d52', '#f08a62', '#d8b46a', '#9f8f78', '#6f6a64', '#c96f61']

export function AnalyticsSection() {
  const { iss, news, categories } = useDashboard()
  const speedData = getSpeedTrendData(iss.speedHistory)
  const speedDomain = getSpeedDomain(speedData)
  const distribution = categories.map((category) => ({
    name: category,
    value: news.articles.filter((article) => article.category === category).length || (news.category === category ? news.articles.length : 0),
  }))

  return (
    <section className="analytics-grid" id="analytics">
      <div className="section-heading full">
        <span className="eyebrow">Visual analytics</span>
        <h2>Telemetry and article distribution</h2>
      </div>

      <GlassPanel className="speed-trend-panel">
        <h3>ISS Speed Trend</h3>
        <ResponsiveContainer width="100%" height={380}>
          <LineChart data={speedData} margin={{ top: 48, right: 26, left: 18, bottom: 68 }}>
            <CartesianGrid stroke="rgba(96, 91, 82, 0.18)" strokeWidth={1} />
            <XAxis
              dataKey="time"
              angle={-52}
              textAnchor="end"
              interval={0}
              height={74}
              tick={{ fill: '#5f6670', fontSize: 12, fontWeight: 600 }}
              stroke="rgba(96, 91, 82, 0.22)"
              tickLine={false}
            />
            <YAxis
              domain={speedDomain}
              tickFormatter={(value) => Math.round(value).toLocaleString()}
              tick={{ fill: '#5f6670', fontSize: 13, fontWeight: 600 }}
              stroke="rgba(96, 91, 82, 0.22)"
              tickLine={false}
              width={76}
            />
            <Tooltip
              formatter={(value) => [`${Math.round(value).toLocaleString()} km/h`, 'ISS Speed']}
              labelFormatter={(label) => `Time ${label}`}
              contentStyle={speedTooltipStyle()}
            />
            <Legend
              verticalAlign="top"
              height={42}
              iconType="plainline"
              formatter={() => <span className="speed-legend-label">ISS Speed (km/h)</span>}
            />
            <Line
              name="ISS Speed (km/h)"
              type="linear"
              dataKey="speed"
              stroke="#e35d52"
              strokeWidth={4}
              dot={{ r: 3, strokeWidth: 2, stroke: '#e35d52', fill: '#fff7ea' }}
              activeDot={{ r: 5, strokeWidth: 2, stroke: '#e35d52', fill: '#fff7ea' }}
            />
          </LineChart>
        </ResponsiveContainer>
      </GlassPanel>

      <GlassPanel className="chart-panel">
        <div className="panel-title-row">
          <div>
            <h3>News Distribution</h3>
            <p>Loaded article categories</p>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={280}>
          <PieChart>
            <Tooltip contentStyle={tooltipStyle()} />
            <Pie data={distribution} dataKey="value" nameKey="name" innerRadius={64} outerRadius={96} paddingAngle={4}>
              {distribution.map((entry, index) => <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />)}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="legend-list">
          {distribution.map((item, index) => (
            <span key={item.name}><i style={{ background: COLORS[index % COLORS.length] }} />{item.name}: {item.value}</span>
          ))}
        </div>
      </GlassPanel>
    </section>
  )
}

function tooltipStyle() {
  return {
    background: 'var(--panel-strong)',
    border: '1px solid var(--line)',
    borderRadius: 14,
    color: 'var(--text)',
    boxShadow: 'var(--shadow)',
  }
}

function speedTooltipStyle() {
  return {
    background: '#fff9ee',
    border: '1px solid rgba(120, 105, 88, 0.22)',
    borderRadius: 12,
    color: '#22252b',
    boxShadow: '0 18px 45px rgba(80, 70, 54, 0.16)',
  }
}

function getSpeedTrendData(history) {
  if (history.length) return history.slice(-18)

  const now = Date.now()
  const baseline = [24870, 24655, 24872, 24868, 24668, 24871, 24872, 24662, 24878, 24882, 24677, 24883, 24668, 24877, 25005, 24875, 24866, 24863]
  return baseline.map((speed, index) => ({
    time: new Date(now - (baseline.length - index) * 15000).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }),
    speed,
  }))
}

function getSpeedDomain(data) {
  const speeds = data.map((point) => point.speed).filter(Number.isFinite)
  if (!speeds.length) return [24500, 25100]
  const min = Math.min(...speeds)
  const max = Math.max(...speeds)
  const lower = Math.floor((min - 80) / 100) * 100
  const upper = Math.ceil((max + 80) / 100) * 100
  return [lower, upper]
}
