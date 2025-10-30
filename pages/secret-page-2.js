import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useRouter } from 'next/router'
import Navbar from '../components/Navbar'
import SecretMessage from '../components/SecretMessage'

export default function SecretPage2() {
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

  // Add or update secret message
  const updateSecretMessage = async () => {
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return alert('User not found')

    const { error } = await supabase.from('secret_messages').upsert({
      user_id: user.id,
      message: secretMessage,
      user_email: user.email
    })

    if (error) {
      alert('Error saving message: ' + error.message)
    } else {
      alert('Secret message saved!')
      fetchSecretMessage() // Refresh displayed message
    }
  }

  return (
    <div style={{ maxWidth: '600px', margin: '20px auto', fontFamily: 'Arial, sans-serif' }}>
      <Navbar />
      <h2>Secret Page 2</h2>

      <div style={{ marginBottom: '20px' }}>
        <label htmlFor="secretMessage">Write your secret message:</label>
        <br />
        <textarea
          id="secretMessage"
          value={secretMessage}
          onChange={e => setSecretMessage(e.target.value)}
          placeholder="Enter your secret message"
          style={{ width: '100%', height: '80px', padding: '6px', marginTop: '6px' }}
        />
        <br />
        <button
          onClick={updateSecretMessage}
          style={{ marginTop: '10px', padding: '6px 12px', cursor: 'pointer' }}
        >
          Save
        </button>
      </div>

      <h3>Current message:</h3>
      <SecretMessage message={secretMessage} />
    </div>
  )
}
