// All content in this file is fictional demo data.
// No real customers, orders or companies are represented.

export const faqs = [
  {
    id: 1,
    question: 'How do I track my order?',
    answer:
      'Open "My Orders" and select your order to see its delivery status. Demo order numbers look like SH-1001.',
    keywords: ['track', 'order', 'delivery', 'where'],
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

export const fallbackReply =
  'Thanks for your message! This is a demo, so replies are pre-written. Try asking about tracking, returns or your address.'

// Picks a pre-written reply by looking for simple keywords.
// Nothing is sent over the internet.
export function getDemoReply(message) {
  const text = message.toLowerCase()
  const match = faqs.find((faq) =>
    faq.keywords.some((word) => text.includes(word)),
  )
  return match ? match.answer : fallbackReply
}
