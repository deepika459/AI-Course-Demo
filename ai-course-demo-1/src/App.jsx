import { useEffect, useRef, useState } from 'react'
import { faqs as demoFaqs, welcomeMessages, getDemoReply } from './demoData'
import { fetchPublishedFaqs } from './supabaseClient'
import Celebration from './Celebration'
import './App.css'

function App() {
  const [messages, setMessages] = useState(welcomeMessages)
  const [draft, setDraft] = useState('')
  // Start with built-in demo FAQs, then swap in Supabase rows if they load.
  const [faqs, setFaqs] = useState(demoFaqs)
  const [faqSource, setFaqSource] = useState('loading')
  const [celebrating, setCelebrating] = useState(false)
  const messagesRef = useRef(null)
  const chatRef = useRef(null)

  useEffect(() => {
    let active = true
    fetchPublishedFaqs().then((rows) => {
      if (!active) return
      if (rows && rows.length > 0) {
        setFaqs(rows)
        setFaqSource('supabase')
      } else {
        setFaqSource('demo')
      }
    })
    return () => {
      active = false
    }
  }, [])

  // Keep the newest message in view.
  useEffect(() => {
    messagesRef.current.scrollTop = messagesRef.current.scrollHeight
  }, [messages])

  function sendMessage(text) {
    const trimmed = text.trim()
    if (!trimmed) return

    const now = Date.now()
    setMessages((current) => [
      ...current,
      { id: `u${now}`, from: 'user', text: trimmed },
      { id: `a${now}`, from: 'agent', text: getDemoReply(trimmed, faqs) },
    ])
  }

  function askFaq(question) {
    sendMessage(question)
    // On small screens the chat is below the FAQs, so bring it into view.
    chatRef.current.scrollIntoView({ block: 'nearest' })
  }

  function handleSubmit(event) {
    event.preventDefault()
    sendMessage(draft)
    setDraft('')
  }

  return (
    <div className="page">
      <header className="header">
        <div className="brand">
          <span className="logo" aria-hidden="true">S</span>
          <span className="brand-name">Sahaay</span>
          <span className="demo-label">Demo data</span>
        </div>
        <button
          type="button"
          className="name-button"
          onClick={() => setCelebrating(true)}
        >
          Deepika
        </button>
      </header>

      <main className="layout">
        <div className="content">
          <section className="hero">
            <h1>Help, whenever you need it.</h1>
            <p>
              Sahaay is a sample customer-support page. Pick a common
              question or ask our demo assistant in the chat.
            </p>
          </section>

          <section className="faqs" aria-labelledby="faq-title">
            <h2 id="faq-title">Frequently asked questions</h2>
            <p className="source">
              {faqSource === 'loading' && 'Loading FAQs…'}
              {faqSource === 'supabase' && 'Loaded from the Supabase database'}
              {faqSource === 'demo' && 'Showing built-in demo FAQs (database not connected)'}
            </p>
            <div className="faq-grid">
              {faqs.map((faq) => (
                <button
                  key={faq.id}
                  type="button"
                  className="faq-card"
                  onClick={() => askFaq(faq.question)}
                >
                  {faq.question}
                </button>
              ))}
            </div>
          </section>
        </div>

        <section className="chat" aria-labelledby="chat-title" ref={chatRef}>
          <div className="chat-header">
            <h2 id="chat-title">Chat with support</h2>
            <span className="demo-label">Demo data</span>
          </div>

          <ul className="messages" aria-live="polite" ref={messagesRef}>
            {messages.map((message) => (
              <li key={message.id} className={`bubble ${message.from}`}>
                {message.text}
              </li>
            ))}
          </ul>

          <form className="composer" onSubmit={handleSubmit}>
            <label htmlFor="message" className="visually-hidden">
              Type your message
            </label>
            <input
              id="message"
              type="text"
              placeholder="Type your message…"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              autoComplete="off"
            />
            <button type="submit" disabled={!draft.trim()}>
              Send
            </button>
          </form>
          <p className="note">
            Replies are pre-written. No real AI, accounts or personal data are
            used.
          </p>
        </section>
      </main>

      <footer className="footer">
        Sahaay is a classroom demo. All names, orders and messages are fictional.
      </footer>

      {celebrating && (
        <Celebration name="Deepika" onClose={() => setCelebrating(false)} />
      )}
    </div>
  )
}

export default App
