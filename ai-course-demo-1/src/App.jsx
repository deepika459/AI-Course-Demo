import { useEffect, useState } from 'react'
import { faqs as demoFaqs, welcomeMessages, getDemoReply } from './demoData'
import { fetchPublishedFaqs } from './supabaseClient'
import './App.css'

function App() {
  const [messages, setMessages] = useState(welcomeMessages)
  const [draft, setDraft] = useState('')
  // Start with built-in demo FAQs, then swap in Supabase rows if they load.
  const [faqs, setFaqs] = useState(demoFaqs)
  const [faqSource, setFaqSource] = useState('loading')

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

  function sendMessage(text) {
    const trimmed = text.trim()
    if (!trimmed) return

    const now = Date.now()
    setMessages((current) => [
      ...current,
      { id: `u${now}`, from: 'user', text: trimmed },
      { id: `a${now}`, from: 'agent', text: getDemoReply(trimmed) },
    ])
    setDraft('')
  }

  function handleSubmit(event) {
    event.preventDefault()
    sendMessage(draft)
  }

  return (
    <div className="page">
      <header className="header">
        <div className="brand">
          <span className="logo" aria-hidden="true">S</span>
          <span className="brand-name">Sahaay</span>
        </div>
        <span className="demo-label">Demo data</span>
      </header>

      <main>
        <section className="hero">
          <h1>Help, whenever you need it.</h1>
          <p>
            Sahaay is a sample customer-support page. Browse common questions
            or send a message to our demo assistant.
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
              <article key={faq.id} className="faq-card">
                <h3>{faq.question}</h3>
                <p>{faq.answer}</p>
                <button
                  type="button"
                  className="ask-button"
                  onClick={() => sendMessage(faq.question)}
                >
                  Ask in chat
                </button>
              </article>
            ))}
          </div>
        </section>

        <section className="chat" aria-labelledby="chat-title">
          <div className="chat-header">
            <h2 id="chat-title">Chat with support</h2>
            <span className="demo-label small">Demo data</span>
          </div>

          <ul className="messages" aria-live="polite">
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
    </div>
  )
}

export default App
