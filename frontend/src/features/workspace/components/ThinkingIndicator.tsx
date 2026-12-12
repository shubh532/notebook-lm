import { Sparkles } from 'lucide-react'
import styles from './ThinkingIndicator.module.css'

export default function ThinkingIndicator() {
  return (
    <div className={styles.row} role="status" aria-live="polite">
      <span className={styles.avatar} aria-hidden="true">
        <Sparkles size={16} />
      </span>
      <span className={styles.bubble}>
        <span className={styles.dot} />
        <span className={styles.dot} />
        <span className={styles.dot} />
        <span className={styles.label}>Thinking…</span>
      </span>
    </div>
  )
}
