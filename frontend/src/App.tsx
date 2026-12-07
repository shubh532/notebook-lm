import { useAuth } from './auth/useAuth'
import { Alert, Button, Card, TextField } from './components/ui'

export default function App() {
  const { status, user } = useAuth()
  return (
    <main style={{ maxWidth: 420, margin: '4rem auto', padding: '0 1rem' }}>
      <Card style={{ display: 'grid', gap: '1rem' }}>
        <h1>Notebook-LM</h1>
        <Alert variant="info">Auth status: {status}{user ? ` (${user.email})` : ''}</Alert>
        <TextField label="Email" type="email" placeholder="you@example.com" hint="We never share it." />
        <TextField label="Password" type="password" error="Password must contain 12 to 72 characters" />
        <Alert variant="error">Invalid email or password</Alert>
        <Alert variant="success">Account created</Alert>
        <Button fullWidth>Sign in</Button>
        <Button fullWidth variant="ghost">Cancel</Button>
        <Button fullWidth loading>Signing in</Button>
      </Card>
    </main>
  )
}
