-- Sahaay demo: more fictional FAQ rows.
-- Run this once in the Supabase SQL Editor.

insert into public.faq_entries (question, answer, is_published) values
  ('What payment methods do you accept?',
   'Demo store accepts UPI, debit and credit cards, and cash on delivery for orders under ₹5,000.',
   true),
  ('How long does delivery take?',
   'Most demo orders arrive in 3–5 working days. Remote areas may take up to 7 days.',
   true),
  ('How do I contact a support agent?',
   'Use the chat on this page, or call the demo helpline 1800-000-0000 (Mon–Sat, 9am–6pm).',
   true),
  -- This one is a draft (is_published = false), so the website should NOT show it.
  ('Do you offer gift wrapping?',
   'Draft answer: gift wrapping is coming soon to the demo store.',
   false);
