import { Toaster } from 'react-hot-toast'
import 'leaflet/dist/leaflet.css'
import { AnalyticsSection } from './charts/AnalyticsSection'
import { Chatbot } from './components/Chatbot'
import { HeroTelemetry } from './components/HeroTelemetry'
import { IssSection } from './components/IssSection'
import { NewsSection } from './components/NewsSection'
import { DashboardProvider } from './context/DashboardContext.jsx'
import { NavBar } from './layouts/NavBar'
import './App.css'

function App() {
  return (
    <DashboardProvider>
      <Toaster position="top-center" toastOptions={{ className: 'toast' }} />
      <NavBar />
      <main>
        <HeroTelemetry />
        <IssSection />
        <NewsSection />
        <AnalyticsSection />
      </main>
      <Chatbot />
    </DashboardProvider>
  )
}

export default App
