import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useRouter } from 'next/router'
import Navbar from '../components/Navbar'

export default function SecretPage3() {
  const [friendEmail, setFriendEmail] = useState('')
  const [incomingRequests, setIncomingRequests] = useState([])
  const [friends, setFriends] = useState([])
  const [friendMessages, setFriendMessages] = useState([])
  const router = useRouter()

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) router.push('/')
      else loadData()
    })
  }, [])

  const loadData = async () => {
    await fetchFriendRequests()
    await fetchFriendsAndMessages()
  }

  // -------------------------------
  // Fetch incoming friend requests
  // -------------------------------
  const fetchFriendRequests = async () => {
    const { data: { user: currentUser } } = await supabase.auth.getUser()
    const { data, error } = await supabase
      .from('friend_requests')
      .select('id, sender_id, sender_email')
      .eq('receiver_id', currentUser.id)
      .eq('status', 'pending')

    if (error) console.log(error)
    else setIncomingRequests(data || [])
  }

  // --------------------------------------
  // Fetch friends and their secret messages
  // --------------------------------------
  const fetchFriendsAndMessages = async () => {
    const { data: { user: currentUser } } = await supabase.auth.getUser()
    const userId = currentUser.id

    // 1. Fetch friends
    const { data: friendsData, error: friendsError } = await supabase
      .from('friends')
      .select('user1_id, user2_id')
      .or(`user1_id.eq.${userId},user2_id.eq.${userId}`)

    if (friendsError) return console.log(friendsError)

    const friendsList = friendsData || []
    setFriends(friendsList)

    const friendIds = friendsList.map(f => f.user1_id === userId ? f.user2_id : f.user1_id)
    if (friendIds.length === 0) return setFriendMessages([])

    // 2. Fetch messages from friends (emails stored directly)
    const { data: messagesData, error: msgError } = await supabase
      .from('secret_messages')
      .select('user_id, user_email, message')
      .in('user_id', friendIds)

    if (msgError) return console.log(msgError)

    setFriendMessages(messagesData || [])
  }

  // -------------------------------
  // Send friend request
  // -------------------------------
  const sendFriendRequest = async () => {
    if (!friendEmail) return alert('Enter an email')

    const { data: { user: currentUser } } = await supabase.auth.getUser()

    // Get user by email via API route
    const res = await fetch(`/api/get-user-by-email?email=${friendEmail}`)
    const data = await res.json()
    if (!res.ok) return alert(data.error || 'User not found')

    const friendUser = data.user

    const { error } = await supabase.from('friend_requests').insert([
      { sender_id: currentUser.id, receiver_id: friendUser.id, sender_email: currentUser.email }
    ])
    if (error) return alert(error.message)

    alert('Friend request sent!')
    setFriendEmail('')
    fetchFriendRequests()
  }

  // -------------------------------
  // Accept friend request
  // -------------------------------
  const acceptFriendRequest = async (requestId, senderId) => {
    const { data: { user: currentUser } } = await supabase.auth.getUser()
    const userId = currentUser.id

    await supabase.from('friends').insert([{ user1_id: userId, user2_id: senderId }])
    await supabase.from('friend_requests').update({ status: 'accepted' }).eq('id', requestId)

    // Reload friends and messages
    fetchFriendRequests()
    fetchFriendsAndMessages()
  }

  return (
    <div style={{ maxWidth: '900px', margin: '20px auto', fontFamily: 'Arial, sans-serif' }}>
      <Navbar />
      <h2>Secret Page 3: Friends & Messages</h2>

      {/* Send Friend Request */}
      <div style={{ marginBottom: '20px' }}>
        <input
          type="email"
          value={friendEmail}
          onChange={e => setFriendEmail(e.target.value)}
          placeholder="Friend's email"
          style={{ padding: '6px', width: '250px', marginRight: '10px' }}
        />
        <button onClick={sendFriendRequest} style={{ padding: '6px 12px' }}>
          Send Friend Request
        </button>
      </div>

      {/* Incoming Friend Requests */}
      <h3>Incoming Friend Requests</h3>
      <table border="1" cellPadding="6" cellSpacing="0" style={{ width: '100%', marginBottom: '20px' }}>
        <thead>
          <tr>
            <th>Sender Email</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {incomingRequests.length === 0 ? (
            <tr><td colSpan="2">No pending requests</td></tr>
          ) : (
            incomingRequests.map(req => (
              <tr key={req.id}>
                <td>{req.sender_email}</td>
                <td>
                  <button onClick={() => acceptFriendRequest(req.id, req.sender_id)}>Accept</button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* Friends List */}
      <h3>Friends List</h3>
      <table border="1" cellPadding="6" cellSpacing="0" style={{ width: '100%', marginBottom: '20px' }}>
        <thead>
          <tr>
            <th>Friend ID</th>
          </tr>
        </thead>
        <tbody>
          {friends.length === 0 ? (
            <tr><td>No friends yet</td></tr>
          ) : (
            friends.map(f => (
              <tr key={`${f.user1_id}-${f.user2_id}`}>
                <td>{f.user1_id} / {f.user2_id}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* Friends' Secret Messages */}
      <h3>Friends' Secret Messages</h3>
      <table border="1" cellPadding="6" cellSpacing="0" style={{ width: '100%' }}>
        <thead>
          <tr>
            <th>Friend Email</th>
            <th>Message</th>
          </tr>
        </thead>
        <tbody>
          {friendMessages.length === 0 ? (
            <tr><td colSpan="2">No messages available or you are not friends</td></tr>
          ) : (
            friendMessages.map(msg => (
              <tr key={msg.user_id}>
                <td>{msg.user_email}</td>
                <td>{msg.message}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}
