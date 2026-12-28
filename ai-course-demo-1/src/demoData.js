// All content in this file is fictional demo data.
// No real customers, orders or companies are represented.

export const faqs = [
  {
    id: 1,
    question: 'How do I track my order?',
    answer:
      'Open "My Orders" and select your order to see its delivery status. Demo order numbers look like SH-1001.',
    keywords: ['track', 'delivery', 'where'],
  },
  {
    id: 2,
    question: 'Can I return a product?',
    answer:
      'Yes. Most items can be returned within 15 days of delivery. Choose "Return item" from the order page.',
    keywords: ['return', 'refund', 'exchange'],
  },
  {
    id: 3,
    question: 'How do I change my delivery address?',
    answer:
      'You can update the address from "My Account" before the order is shipped.',
    keywords: ['address', 'change', 'update'],
  },
]

export const welcomeMessages = [
  {
    id: 'w1',
    from: 'agent',
    text: 'Namaste! I am Asha, your Sahaay support assistant (demo). How can I help you today?',
  },
  {
    id: 'w2',
    from: 'user',
    text: 'Hi, I placed an order yesterday. Order SH-1001.',
  },
  {
    id: 'w3',
    from: 'agent',
    text: 'Thanks, Ravi! Demo order SH-1001 is packed and will ship tomorrow.',
  },
]

// Words too common to show what a message is about.
const COMMON_WORDS = new Set(
  'a an and are can do does for have how i is it me my need of order orders take the to want what with you your'.split(' '),
)

const getWords = (text) =>
  (text.toLowerCase().match(/[a-z]+/g) ?? []).filter(
    (word) => word.length > 2 && !COMMON_WORDS.has(word),
  )

// Treats "pay" and "payment", or "return" and "returned", as the same word.
const isSameWord = (a, b) => a.startsWith(b) || b.startsWith(a)

// Picks a pre-written reply using simple word matching. When a message is
// unclear, the reply suggests relevant questions about the visitor's order.
// Nothing is sent over the internet.
export function getDemoReply(message, faqList) {
  const text = message.trim().toLowerCase()
  const exact = faqList.find((faq) => faq.question.toLowerCase() === text)
  if (exact) return exact.answer

  const words = getWords(message)
  const scored = faqList.map((faq) => {
    // FAQs from the database have no keywords, so reuse the demo ones.
    const keywords =
      faqs.find((demo) => demo.question === faq.question)?.keywords ?? []
    const topics = [...getWords(faq.question), ...keywords]
    const score = words.filter((word) =>
      topics.some((topic) => isSameWord(word, topic)),
    ).length
    return { faq, score }
  })

  const best = Math.max(...scored.map((item) => item.score))
  const matches = scored.filter((item) => item.score === best)
  if (best > 0 && matches.length === 1) return matches[0].faq.answer

  const suggestions = matches
    .slice(0, 3)
    .map((item) => `• ${item.faq.question}`)
    .join('\n')
  return `I'm here to support you with questions about your orders. You can ask me things like:\n${suggestions}`
}
