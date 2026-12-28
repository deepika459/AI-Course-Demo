-- Sahaay demo: FAQ table
-- All rows below are fictional demo data.
-- Run this once. If anything fails, nothing is saved (it runs as one transaction).

begin;

-- 1. The table
create table public.faq_entries (
  id           bigint generated always as identity primary key,
  question     text        not null,
  answer       text        not null,
  is_published boolean     not null default false,
  created_at   timestamptz not null default now()
);

-- 2. Turn on Row Level Security (RLS).
--    With RLS on, nobody using the public (anon) key can see or change any row
--    unless a policy below allows it.
alter table public.faq_entries enable row level security;

-- 3. Public visitors may READ only published rows.
create policy "Public can read published FAQs"
  on public.faq_entries
  for select
  to anon, authenticated
  using (is_published = true);

-- No insert, update or delete policies exist, so RLS blocks those for the public.
-- As a second lock, remove the write permissions entirely and grant read only.
revoke insert, update, delete, truncate on public.faq_entries from anon, authenticated;
grant select on public.faq_entries to anon, authenticated;

-- 4. Three fictional FAQ rows (same content as the app's demo data).
insert into public.faq_entries (question, answer, is_published) values
  ('How do I track my order?',
   'Open "My Orders" and select your order to see its delivery status. Demo order numbers look like SH-1001.',
   true),
  ('Can I return a product?',
   'Yes. Most items can be returned within 15 days of delivery. Choose "Return item" from the order page.',
   true),
  ('How do I change my delivery address?',
   'You can update the address from "My Account" before the order is shipped.',
   true);

commit;
