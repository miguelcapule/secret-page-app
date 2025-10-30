export default function SecretMessage({ message }) {
  return <div style={{ padding: '5px', border: '1px solid #ccc', marginBottom: '5px' }}>
    {message || 'No message'}
  </div>
}
