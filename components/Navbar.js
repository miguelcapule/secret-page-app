import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useRouter } from 'next/router'
import styles from '../styles/Navbar.module.css'

export default function Navbar() {
  const router = useRouter()
  const currentPath = router.pathname
  const [userEmail, setUserEmail] = useState('')

  useEffect(() => {
    const fetchUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) setUserEmail(user.email)
    }
    fetchUser()
  }, [])

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/')
  }

  const handleDeleteAccount = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    await supabase.from('secret_messages').delete().eq('user_id', user.id)
    await supabase.from('friend_requests').delete().or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
    await supabase.from('friends').delete().or(`user1_id.eq.${user.id},user2_id.eq.${user.id}`)
    
    alert('Account deletion requires server-side request!')
  }

  return (
    <nav className={styles.navbar}>
      <div className={styles.navLeft}>
        <button 
          className={currentPath === '/secret-page-1' ? styles.active : ''}
          onClick={() => router.push('/secret-page-1')}
        >
          Page 1
        </button>
        <button 
          className={currentPath === '/secret-page-2' ? styles.active : ''}
          onClick={() => router.push('/secret-page-2')}
        >
          Page 2
        </button>
        <button 
          className={currentPath === '/secret-page-3' ? styles.active : ''}
          onClick={() => router.push('/secret-page-3')}
        >
          Page 3
        </button>
        <button onClick={handleSignOut}>Sign Out</button>
      </div>

      <div className={styles.navRight}>
        <small>Logged in as: {userEmail || 'Loading...'}</small>
      </div>
    </nav>
  )
}
