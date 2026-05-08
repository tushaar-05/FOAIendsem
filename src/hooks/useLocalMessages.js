import { useEffect, useState } from 'react'
import { readStorage, writeStorage } from '../utils/storage'

export function useLocalMessages() {
  const [messages, setMessages] = useState(() =>
    readStorage('foai-chat-messages', [
      {
        role: 'assistant',
        content: 'Ask me about the ISS, astronauts, or loaded news. I only use dashboard data.',
      },
    ]),
  )

  useEffect(() => {
    writeStorage('foai-chat-messages', messages.slice(-30))
  }, [messages])

  const pushMessage = (message) => setMessages((current) => [...current, message].slice(-30))
  const clearMessages = () =>
    setMessages([
      {
        role: 'assistant',
        content: 'Chat cleared. I am still scoped to the current dashboard state.',
      },
    ])

  return { messages, pushMessage, clearMessages }
}
