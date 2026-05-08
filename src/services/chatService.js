export async function askDashboardAssistant(prompt, dashboardData) {
  const localAnswer = answerLocally(prompt, dashboardData)
  if (localAnswer) return localAnswer

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, dashboardData }),
    })
    if (!response.ok) throw new Error('AI request failed')
    const data = await response.json()
    return data.answer || fallback()
  } catch {
    return fallback()
  }
}

function answerLocally(prompt, data) {
  const text = prompt.toLowerCase()
  if (text.includes('latitude') || text === 'lat' || text.includes(' lat ')) {
    return `The ISS latitude in the dashboard is ${formatNumber(data.iss.latitude)}.`
  }
  if (text.includes('longitude') || text === 'lon' || text === 'lng' || text.includes(' lon ') || text.includes(' lng ')) {
    return `The ISS longitude in the dashboard is ${formatNumber(data.iss.longitude)}.`
  }
  if (text.includes('coordinate') || text.includes('lat long') || text.includes('lat/lon')) {
    return `The current dashboard coordinates are latitude ${formatNumber(data.iss.latitude)} and longitude ${formatNumber(data.iss.longitude)}.`
  }
  if (text.includes('nearest') || text.includes('city') || text.includes('ocean')) {
    return `The nearest place shown in the dashboard is ${data.iss.locationName}.`
  }
  if (text.includes('tracked') || text.includes('positions')) {
    return `The dashboard currently has ${data.iss.positionsTracked || 0} ISS positions tracked.`
  }
  if (text.includes('where') || text.includes('location')) {
    return `The dashboard currently places the ISS near ${data.iss.locationName}. Coordinates: ${data.iss.latitude?.toFixed(4)}, ${data.iss.longitude?.toFixed(4)}.`
  }
  if (text.includes('speed')) {
    return `The latest calculated ISS speed is ${Math.round(data.iss.speed || 0).toLocaleString()} km/h, based on the last two tracked positions.`
  }
  if (text.includes('astronaut') || text.includes('people') || text.includes('space')) {
    const names = data.people.people?.map((person) => person.name).join(', ')
    return `${data.people.number || 0} people are listed in space right now${names ? `: ${names}` : '.'}`
  }
  if (text.includes('how many') && text.includes('news')) {
    return `There are ${data.news.articles.length} news articles currently loaded in the dashboard.`
  }
  if (text.includes('news') || text.includes('summary') || text.includes('headline')) {
    if (!data.news.articles.length) return 'No news articles are loaded in dashboard state yet.'
    return data.news.articles
      .slice(0, 5)
      .map((article, index) => `${index + 1}. ${article.title} - ${article.source}`)
      .join('\n')
  }
  return null
}

function formatNumber(value) {
  return Number.isFinite(value) ? value.toFixed(4) : 'not available yet'
}

function fallback() {
  return 'I can only answer from the ISS and News data currently loaded in this dashboard. I do not have enough dashboard data for that question.'
}
