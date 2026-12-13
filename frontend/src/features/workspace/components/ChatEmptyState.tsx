import { Sparkles } from 'lucide-react'
import { SUGGESTED_PROMPTS } from '../data/mockAiResponses'
import IllustratedIcon from '../../../components/common/IllustratedIcon'
import styles from './ChatEmptyState.module.css'

type ChatEmptyStateProps = {
  selectedCount: number
  onSelectPrompt: (prompt: string) => void
}

export default function ChatEmptyState({ selectedCount, onSelectPrompt }: ChatEmptyStateProps) {
  return (
    <div className={styles.wrapper}>
      <IllustratedIcon>
        <Sparkles size={26} />
      </IllustratedIcon>
      <h2 className={styles.title}>Start exploring your sources</h2>
      <p className={styles.text}>
        Ask questions, understand complex topics, and discover insights from your documents.
      </p>
      {selectedCount === 0 && (
        <p className={styles.warning}>No sources are selected yet. Select sources to ground the answers.</p>
      )}
      <div className={styles.prompts}>
        {SUGGESTED_PROMPTS.map((prompt) => (
          <button key={prompt} type="button" className={styles.prompt} onClick={() => onSelectPrompt(prompt)}>
            {prompt}
          </button>
        ))}
      </div>
    </div>
  )
}
