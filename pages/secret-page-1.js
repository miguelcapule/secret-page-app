import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useRouter } from 'next/router'
import Navbar from '../components/Navbar'
import SecretMessage from '../components/SecretMessage'

export default function SecretPage1() {
  const router = useRouter()
  const [secretMessage, setSecretMessage] = useState('')

  // Ensure user is authenticated
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) router.push('/')
      else fetchSecretMessage()
    })
  }, [])

  // Fetch user's secret message
  const fetchSecretMessage = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    const { data } = await supabase
      .from('secret_messages')
      .select('message')
      .eq('user_id', user.id)
      .single()
    setSecretMessage(data?.message || '')
  }

  const deleteAccount = async () => {
    if (!confirm('Are you sure you want to delete your account? This action cannot be undone.'))
        return

    const { data: { user }, error } = await supabase.auth.getUser()
    if (error || !user) return alert('Unable to get user info')

    try {
        const res = await fetch('/api/delete-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id })
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || 'Deletion failed')

        // Sign out locally
        await supabase.auth.signOut()

        alert('Account deleted successfully')
        router.push('/') // redirect to login
    } catch (err) {
        alert('Error deleting account: ' + err.message)
    }
  }

  return (
    <div style={{ maxWidth: '600px', margin: '20px auto', fontFamily: 'Arial, sans-serif' }}>
      <Navbar />
      <h2>Secret Page 1</h2>

      <h3>Your secret message:</h3>
      <SecretMessage message={secretMessage} />

      <div style={{ marginTop: '20px' }}>
        <button
          onClick={deleteAccount}
          style={{ padding: '6px 12px', backgroundColor: '#e74c3c', color: 'white', border: 'none', cursor: 'pointer' }}
        >
          Delete Account
        </button>
      </div>
    </div>
  )
}
