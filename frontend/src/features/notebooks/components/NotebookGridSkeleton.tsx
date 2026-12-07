import styles from './NotebookGridSkeleton.module.css'

export default function NotebookGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <ul className={styles.grid} aria-busy="true" aria-label="Loading notebooks">
      {Array.from({ length: count }, (_, index) => (
        <li key={index} className={styles.card}>
          <span className={styles.icon} />
          <span className={styles.lineLong} />
          <span className={styles.lineShort} />
        </li>
      ))}
    </ul>
  )
}
