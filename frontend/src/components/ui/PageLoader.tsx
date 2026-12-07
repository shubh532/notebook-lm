import styles from './PageLoader.module.css'

export default function PageLoader() {
  return (
    <div className={styles.wrapper} role="status" aria-label="Loading">
      <span className={styles.spinner} />
    </div>
  )
}
