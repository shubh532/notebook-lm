import { Hammer } from 'lucide-react'
import EmptyState from '../components/common/EmptyState'

export default function ComingSoonPage({ title }: { title: string }) {
  return (
    <EmptyState
      icon={<Hammer size={26} />}
      title={`${title} is coming soon`}
      description="This part of the workspace hasn't been built yet."
    />
  )
}
