import { createClient } from '@supabase/supabase-js'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY // use service role key here
)

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end()

  const { userId } = req.body
  if (!userId) return res.status(400).json({ error: 'No userId provided' })

  try {
    // Delete related secret messages
    await supabaseAdmin.from('secret_messages').delete().eq('user_id', userId)
    await supabaseAdmin.from('friend_requests').delete()
      .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
    await supabaseAdmin.from('friends').delete()
      .or(`user1_id.eq.${userId},user2_id.eq.${userId}`)

    // Delete user
    const { error } = await supabaseAdmin.auth.admin.deleteUser(userId)
    if (error) return res.status(400).json({ error: error.message })

    res.status(200).json({ message: 'User deleted successfully' })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}
