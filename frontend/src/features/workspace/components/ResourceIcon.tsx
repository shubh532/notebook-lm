import { AlignLeft, CirclePlay, File, FileSpreadsheet, FileText, FileType, Globe } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { cx } from '../../../components/ui/cx'
import type { ResourceType } from '../types/workspace.types'
import styles from './ResourceIcon.module.css'

const ICONS: Record<ResourceType, { icon: LucideIcon; tone: string }> = {
  PDF: { icon: FileText, tone: 'danger' },
  DOCX: { icon: FileType, tone: 'blue' },
  TXT: { icon: File, tone: 'slate' },
  CSV: { icon: FileSpreadsheet, tone: 'teal' },
  WEBSITE: { icon: Globe, tone: 'blue' },
  YOUTUBE: { icon: CirclePlay, tone: 'danger' },
  TEXT: { icon: AlignLeft, tone: 'violet' },
}

type ResourceIconProps = {
  type: ResourceType
  size?: number
}

export default function ResourceIcon({ type, size = 18 }: ResourceIconProps) {
  const { icon: Icon, tone } = ICONS[type]
  return (
    <span className={cx(styles.icon, styles[tone])} aria-hidden="true">
      <Icon size={size} />
    </span>
  )
}
