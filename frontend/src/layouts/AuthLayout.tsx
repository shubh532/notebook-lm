import { Outlet } from 'react-router-dom'
import { Card } from '../components/ui'
import styles from './AuthLayout.module.css'

export default function AuthLayout() {
  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <p className={styles.brand}>Notebook-LM</p>
        <Card>
          <Outlet />
        </Card>
      </div>
    </main>
  )
}
