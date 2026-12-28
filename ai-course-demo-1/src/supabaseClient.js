import { createClient } from '@supabase/supabase-js'

// Public values only, read from .env.local (see .env.example).
const url = import.meta.env.VITE_SUPABASE_URL
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

// If the settings are missing, supabase is null and the app uses built-in demo data.
export const supabase =
  url && publishableKey ? createClient(url, publishableKey) : null

// Returns the published FAQs, or null if Supabase is not set up or unreachable.
export async function fetchPublishedFaqs() {
  if (!supabase) return null

  const { data, error } = await supabase
    .from('faq_entries')
    .select('id, question, answer')
    .eq('is_published', true)
    .order('id')

  if (error) {
    console.warn('Could not load FAQs from Supabase:', error.message)
    return null
  }
  return data
}
