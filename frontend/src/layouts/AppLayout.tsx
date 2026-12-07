import { Outlet } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import styles from './AppLayout.module.css'

export default function AppLayout() {
  const { user } = useAuth()

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <span className={styles.brand}>Notebook-LM</span>
        <span className={styles.user}>{user?.firstName} {user?.lastName}</span>
      </header>
      <main className={styles.content}>
        <Outlet />
      </main>
    </div>
  )
}
