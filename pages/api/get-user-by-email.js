import { createClient } from '@supabase/supabase-js'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)

export default async function handler(req, res) {
  const { email } = req.query
  if (!email) return res.status(400).json({ error: 'Email is required' })

  try {
    const { data, error } = await supabaseAdmin.auth.admin.listUsers()
    if (error) return res.status(500).json({ error: error.message })

    const user = (data.users || []).find(u => u.email === email)
    if (!user) return res.status(404).json({ error: 'User not found' })

    res.status(200).json({ user })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}
