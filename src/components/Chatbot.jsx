import { AnimatePresence, motion } from 'framer-motion'
import { Bot, Send, Trash2, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useDashboard } from '../context/useDashboard'
import { useLocalMessages } from '../hooks/useLocalMessages'
import { askDashboardAssistant } from '../services/chatService'

export function Chatbot() {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const { iss, people, news } = useDashboard()
  const { messages, pushMessage, clearMessages } = useLocalMessages()

  const dashboardData = useMemo(
    () => ({
      iss: {
        latitude: iss.latitude,
        longitude: iss.longitude,
        speed: iss.speed,
        locationName: iss.locationName,
        positionsTracked: iss.positions.length,
      },
      people: { number: people.number, people: people.people },
      news: {
        articles: news.articles.map(({ title, source, description, publishedAt, category }) => ({
          title,
          source,
          description,
          publishedAt,
          category,
        })),
      },
    }),
    [iss, people, news.articles],
  )

  const submit = async (event) => {
    event.preventDefault()
    const prompt = input.trim()
    if (!prompt || loading) return
    setInput('')
    pushMessage({ role: 'user', content: prompt })
    setLoading(true)
    const answer = await askDashboardAssistant(prompt, dashboardData)
    pushMessage({ role: 'assistant', content: answer })
    setLoading(false)
  }

  return (
    <div className="chatbot">
      <AnimatePresence>
        {open && (
          <motion.div
            className="chat-window"
            initial={{ opacity: 0, y: 22, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.98 }}
          >
            <div className="chat-header">
              <div>
                <strong>Dashboard AI</strong>
                <small>Mistral scoped to local state</small>
              </div>
              <div>
                <button className="icon-button" type="button" onClick={clearMessages} aria-label="Clear chat">
                  <Trash2 size={15} />
                </button>
                <button className="icon-button" type="button" onClick={() => setOpen(false)} aria-label="Close chat">
                  <X size={15} />
                </button>
              </div>
            </div>
            <div className="chat-messages">
              {messages.map((message, index) => (
                <div key={`${message.role}-${index}`} className={`message-bubble ${message.role}`}>
                  {message.content}
                </div>
              ))}
              {loading && <div className="typing-indicator"><span /><span /><span /></div>}
            </div>
            <form className="chat-input" onSubmit={submit}>
              <input value={input} onChange={(event) => setInput(event.target.value)} placeholder="Ask about ISS or loaded news..." />
              <button type="submit" aria-label="Send message"><Send size={16} /></button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
      <button className="chat-fab" type="button" onClick={() => setOpen((value) => !value)} aria-label="Open AI chatbot">
        <Bot size={22} />
      </button>
    </div>
  )
}
