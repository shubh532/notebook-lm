import { useState } from 'react'
import { ClipboardType, Globe, Library, Upload } from 'lucide-react'
import Dialog from '../../../components/common/Dialog'
import Tabs from '../../../components/common/Tabs'
import type { LibraryResource } from '../types/workspace.types'
import LibraryTab from './addSources/LibraryTab'
import PasteTextTab from './addSources/PasteTextTab'
import UploadFilesTab from './addSources/UploadFilesTab'
import WebsiteTab from './addSources/WebsiteTab'

type AddSourcesTab = 'upload' | 'website' | 'text' | 'library'

type AddSourcesDialogProps = {
  open: boolean
  library: LibraryResource[]
  onAddFiles: (files: File[]) => Promise<void>
  onAddWebsite: (url: string) => string | null
  onAddText: (title: string, text: string) => void
  onAddLibrary: (items: LibraryResource[]) => void
  onClose: () => void
}

const TABS = [
  { value: 'upload' as const, label: 'Upload', icon: <Upload size={15} aria-hidden="true" /> },
  { value: 'website' as const, label: 'Website', icon: <Globe size={15} aria-hidden="true" /> },
  { value: 'text' as const, label: 'Paste text', icon: <ClipboardType size={15} aria-hidden="true" /> },
  { value: 'library' as const, label: 'Library', icon: <Library size={15} aria-hidden="true" /> },
]

export default function AddSourcesDialog({
  open,
  library,
  onAddFiles,
  onAddWebsite,
  onAddText,
  onAddLibrary,
  onClose,
}: AddSourcesDialogProps) {
  const [tab, setTab] = useState<AddSourcesTab>('upload')

  return (
    <Dialog
      open={open}
      size="lg"
      title="Add sources"
      description="Sources give the AI the material to answer from."
      onClose={onClose}
    >
      <Tabs items={TABS} value={tab} onChange={setTab} label="Source type" fullWidth />
      <div hidden={tab !== 'upload'}>
        <UploadFilesTab onAddFiles={onAddFiles} />
      </div>
      <div hidden={tab !== 'website'}>
        <WebsiteTab onAddWebsite={onAddWebsite} />
      </div>
      <div hidden={tab !== 'text'}>
        <PasteTextTab onAddText={onAddText} />
      </div>
      <div hidden={tab !== 'library'}>
        <LibraryTab items={library} onAddLibrary={onAddLibrary} />
      </div>
    </Dialog>
  )
}
