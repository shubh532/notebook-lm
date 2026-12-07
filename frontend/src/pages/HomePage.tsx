import { useAuth } from '../auth/useAuth'

export default function HomePage() {
  const { user } = useAuth()

  return (
    <section>
      <h1>Welcome, {user?.firstName}</h1>
      <p>Your notebooks will appear here.</p>
    </section>
  )
}
