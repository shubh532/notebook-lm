import { Plus, Sparkles } from 'lucide-react'
import { Button } from '../../../components/ui'
import { getGreeting } from '../../../utils/time'
import styles from './WelcomeSection.module.css'

type WelcomeSectionProps = {
  name: string
  onCreate: () => void
  onExploreRecent: () => void
}

export default function WelcomeSection({ name, onCreate, onExploreRecent }: WelcomeSectionProps) {
  return (
    <section className={styles.welcome}>
      <div>
        <h1 className={styles.heading}>
          {getGreeting()}, {name}
        </h1>
        <p className={styles.subtitle}>
          Your knowledge workspace. What would you like to explore today?
        </p>
      </div>
      <div className={styles.actions}>
        <Button onClick={onCreate}>
          <Plus size={18} aria-hidden="true" />
          Create new notebook
        </Button>
        <Button variant="ghost" onClick={onExploreRecent}>
          <Sparkles size={16} aria-hidden="true" />
          Explore recent activity
        </Button>
      </div>
    </section>
  )
}
