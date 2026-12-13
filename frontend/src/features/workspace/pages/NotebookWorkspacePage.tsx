import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { NotebookText, PanelLeftOpen, PanelRightOpen } from 'lucide-react'
import ConfirmDialog from '../../../components/common/ConfirmDialog'
import EmptyState from '../../../components/common/EmptyState'
import IconButton from '../../../components/common/IconButton'
import { useToast } from '../../../components/common/useToast'
import { PageLoader } from '../../../components/ui'
import { cx } from '../../../components/ui/cx'
import DeleteNotebookDialog from '../../notebooks/components/DeleteNotebookDialog'
import NotebookFormDialog from '../../notebooks/components/NotebookFormDialog'
import type { Notebook, NotebookInput } from '../../notebooks/types'
import { useNotebooks } from '../../notebooks/useNotebooks'
import AddSourcesDialog from '../components/AddSourcesDialog'
import CenterHeader from '../components/CenterHeader'
import type { CenterTab } from '../components/CenterHeader'
import ChatPanel from '../components/ChatPanel'
import MobileNav from '../components/MobileNav'
import type { MobileSection } from '../components/MobileNav'
import NotebookHeader from '../components/NotebookHeader'
import ResourcePreview from '../components/ResourcePreview'
import LeftPanel from '../components/LeftPanel'
import type { LeftTab } from '../components/LeftPanel'
import StudioPanel from '../components/StudioPanel'
import type { StudioTab } from '../components/StudioPanel'
import WebSearchPanel from '../components/WebSearchPanel'
import { mockLibrary } from '../data/mockLibrary'
import { useChat } from '../hooks/useChat'
import { useWebSearch } from '../hooks/useWebSearch'
import { useWorkspaceData } from '../hooks/useWorkspaceData'
import type {
  LibraryResource,
  NoteDraft,
  NotebookNote,
  NotebookResource,
  WebSearchResult,
} from '../types/workspace.types'
import { readPreviewText, resourceTypeFromFile } from '../utils/files'
import { draftFromMessage } from '../utils/notes'
import { parseWebsiteUrl } from '../utils/url'
import styles from './NotebookWorkspacePage.module.css'

type Drawer = 'sources' | 'studio' | null

function Workspace({ notebook }: { notebook: Notebook }) {
  const navigate = useNavigate()
  const toast = useToast()
  const { update, toggleStar } = useNotebooks()
  const data = useWorkspaceData(notebook)
  const chat = useChat(notebook)
  const webSearch = useWebSearch()

  const [centerTab, setCenterTab] = useState<CenterTab>('chat')
  const [drawer, setDrawer] = useState<Drawer>(null)
  const [leftCollapsed, setLeftCollapsed] = useState(false)
  const [rightCollapsed, setRightCollapsed] = useState(false)
  const [studioTab, setStudioTab] = useState<StudioTab>('notes')
  const [leftTab, setLeftTab] = useState<LeftTab>('conversations')
  const [draft, setDraft] = useState<NoteDraft | null>(null)
  const [draftKey, setDraftKey] = useState(0)
  const [addOpen, setAddOpen] = useState(false)
  const [previewId, setPreviewId] = useState<string | null>(null)
  const [citedPage, setCitedPage] = useState<number | undefined>()
  const [clearOpen, setClearOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)

  const previewResource = data.resources.find((resource) => resource.id === previewId) ?? null
  const availableLibrary = mockLibrary.filter(
    (item) => !data.resources.some((resource) => resource.title === item.title),
  )
  const mobileSection: MobileSection = drawer ?? 'chat'

  useEffect(() => {
    if (!drawer) return
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') setDrawer(null)
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [drawer])

  const openSources = useCallback(() => {
    setLeftTab('sources')
    setDrawer('sources')
  }, [])

  const openStudio = useCallback(() => {
    setRightCollapsed(false)
    setDrawer('studio')
  }, [])

  function openPreview(resource: NotebookResource, page?: number) {
    setCitedPage(page)
    setPreviewId(resource.id)
  }

  function handleOpenCitation(resourceId: string, page?: number) {
    const resource = data.resources.find((item) => item.id === resourceId)
    if (!resource) {
      toast.info('That source is no longer in this notebook')
      return
    }
    openPreview(resource, page)
  }

  async function handleAddFiles(files: File[]) {
    const inputs = await Promise.all(
      files.map(async (file) => {
        const type = resourceTypeFromFile(file.name) ?? 'TXT'
        return {
          title: file.name,
          type,
          size: file.size,
          extractedText: await readPreviewText(file, type),
        }
      }),
    )
    data.addResources(inputs)
    toast.success(inputs.length === 1 ? 'Source added' : `${inputs.length} sources added`)
    setAddOpen(false)
  }

  function handleAddWebsite(url: string): string | null {
    const parsed = parseWebsiteUrl(url)
    if (!parsed) return 'Enter a valid website address, for example https://example.com/article'
    if (data.hasUrl(parsed.url)) return 'This page is already a source in this notebook'

    data.addResources([
      {
        title: parsed.title,
        type: parsed.type,
        sourceUrl: parsed.url,
        extractedText: `Simulated extraction of ${parsed.url}. Real page content will appear here once processing is connected to the backend.`,
      },
    ])
    toast.success(`Added ${parsed.host}`)
    setAddOpen(false)
    return null
  }

  function handleAddText(title: string, text: string) {
    data.addResources([{ title, type: 'TEXT', extractedText: text }])
    toast.success('Text added as a source')
    setAddOpen(false)
  }

  function handleAddLibrary(items: LibraryResource[]) {
    data.addLibraryResources(items)
    toast.success(items.length === 1 ? 'Source added' : `${items.length} sources added`)
    setAddOpen(false)
  }

  function handleAddWebResult(result: WebSearchResult) {
    if (data.hasUrl(result.url)) {
      toast.info('This page is already a source in this notebook')
      return
    }
    data.addResources([
      { title: result.title, type: 'WEBSITE', sourceUrl: result.url, extractedText: result.content },
    ])
    toast.success(`Added “${result.title}” to sources`)
  }

  function startNote(next: NoteDraft | null) {
    setDraft(next)
    setDraftKey((key) => key + 1)
    setStudioTab('create')
    openStudio()
  }

  function handleSaveAsNote(messageId: string) {
    startNote(draftFromMessage(chat.messages, messageId))
  }

  function handleSaveNote(next: NoteDraft) {
    data.saveNote(next)
    toast.success(next.id ? 'Note updated' : 'Note saved')
    setDraft(null)
    setStudioTab('notes')
  }

  function handleEditNote(note: NotebookNote) {
    startNote({ id: note.id, title: note.title, content: note.content })
  }

  function handleCancelNote() {
    setDraft(null)
    setStudioTab('notes')
  }

  function handleMobileSection(section: MobileSection) {
    setDrawer(section === 'chat' ? null : section)
  }

  async function handleSaveTitle(title: string) {
    await update(notebook.id, { title, description: notebook.description })
  }

  async function handleSaveSettings(values: NotebookInput) {
    await update(notebook.id, values)
    toast.success('Notebook updated')
    setSettingsOpen(false)
  }

  async function handleToggleStar() {
    try {
      await toggleStar(notebook.id)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not update the notebook')
    }
  }

  async function handleClearConversation() {
    await chat.clear()
    toast.success('Conversation cleared')
    setClearOpen(false)
  }

  return (
    <div className={styles.workspace}>
      <NotebookHeader
        notebook={notebook}
        onSaveTitle={handleSaveTitle}
        onShare={() => toast.info('Sharing is coming soon')}
        onOpenSettings={() => setSettingsOpen(true)}
        onToggleStar={handleToggleStar}
        onClearConversation={() => setClearOpen(true)}
        onDelete={() => setDeleteOpen(true)}
      />

      <div className={styles.body}>
        {drawer && <div className={styles.overlay} onClick={() => setDrawer(null)} aria-hidden="true" />}

        <aside
          className={cx(styles.side, styles.left, leftCollapsed && styles.collapsed, drawer === 'sources' && styles.open)}
          aria-label="Library"
        >
          <IconButton label="Expand sources panel" className={styles.rail} onClick={() => setLeftCollapsed(false)}>
            <PanelLeftOpen size={18} aria-hidden="true" />
          </IconButton>
          <div className={styles.panelContent}>
            <LeftPanel
              tab={leftTab}
              onTabChange={setLeftTab}
              conversations={chat.conversations}
              activeConversationId={chat.activeId}
              conversationsBusy={chat.sending || chat.status === 'loading'}
              onSelectConversation={chat.select}
              onNewConversation={chat.newChat}
              onRenameConversation={chat.rename}
              onDeleteConversation={chat.remove}
              resources={data.resources}
              selectedCount={data.contextResources.length}
              onToggleResource={(resource) => data.toggleResource(resource.id)}
              onSetAllSelected={data.setAllSelected}
              onPreviewResource={(resource) => openPreview(resource)}
              onRenameResource={data.renameResource}
              onRemoveResource={data.removeResource}
              onAddSources={() => setAddOpen(true)}
              onCollapse={() => setLeftCollapsed(true)}
              onClose={() => setDrawer(null)}
            />
          </div>
        </aside>

        <main className={styles.center}>
          <CenterHeader
            tab={centerTab}
            onBack={() => setCenterTab('chat')}
            hasMessages={chat.messages.length > 0}
            onClear={() => setClearOpen(true)}
            onOpenSources={openSources}
            onOpenStudio={openStudio}
          />
          {centerTab === 'chat' ? (
            <ChatPanel
              messages={chat.messages}
              status={chat.status}
              sending={chat.sending}
              onRetry={chat.reload}
              selectedCount={data.contextResources.length}
              onSend={chat.send}
              onRegenerate={chat.regenerate}
              onFeedback={chat.setFeedback}
              onSaveAsNote={handleSaveAsNote}
              onOpenCitation={handleOpenCitation}
              onAttachSource={() => setAddOpen(true)}
              onOpenWebSearch={() => setCenterTab('web')}
              onOpenSources={openSources}
            />
          ) : (
            <WebSearchPanel
              search={webSearch}
              isAdded={(result) => data.hasUrl(result.url)}
              onAdd={handleAddWebResult}
            />
          )}
        </main>

        <aside
          className={cx(styles.side, styles.right, rightCollapsed && styles.collapsed, drawer === 'studio' && styles.open)}
          aria-label="Studio"
        >
          <IconButton label="Expand studio panel" className={styles.rail} onClick={() => setRightCollapsed(false)}>
            <PanelRightOpen size={18} aria-hidden="true" />
          </IconButton>
          <div className={styles.panelContent}>
            <StudioPanel
              notes={data.notes}
              tab={studioTab}
              onTabChange={setStudioTab}
              draft={draft}
              draftKey={draftKey}
              onNewNote={() => startNote(null)}
              onEditNote={handleEditNote}
              onSaveNote={handleSaveNote}
              onCancelEdit={handleCancelNote}
              onDeleteNote={data.deleteNote}
              onCollapse={() => setRightCollapsed(true)}
              onClose={() => setDrawer(null)}
            />
          </div>
        </aside>
      </div>

      <MobileNav active={mobileSection} onChange={handleMobileSection} />

      <AddSourcesDialog
        open={addOpen}
        library={availableLibrary}
        onAddFiles={handleAddFiles}
        onAddWebsite={handleAddWebsite}
        onAddText={handleAddText}
        onAddLibrary={handleAddLibrary}
        onClose={() => setAddOpen(false)}
      />

      <ResourcePreview
        resource={previewResource}
        citedPage={citedPage}
        onToggleContext={(resource) => data.toggleResource(resource.id)}
        onClose={() => setPreviewId(null)}
      />

      <ConfirmDialog
        open={clearOpen}
        title="Clear conversation?"
        message="All messages in this conversation will be removed. Your sources and notes are not affected."
        confirmLabel="Clear conversation"
        danger
        onConfirm={handleClearConversation}
        onClose={() => setClearOpen(false)}
      />

      <NotebookFormDialog
        open={settingsOpen}
        heading="Notebook settings"
        submitLabel="Save changes"
        initialValues={{ title: notebook.title, description: notebook.description }}
        onSubmit={handleSaveSettings}
        onClose={() => setSettingsOpen(false)}
      />

      <DeleteNotebookDialog
        notebook={deleteOpen ? notebook : null}
        onClose={() => setDeleteOpen(false)}
        onDeleted={() => navigate('/notebooks', { replace: true })}
      />
    </div>
  )
}

export default function NotebookWorkspacePage() {
  const { notebookId } = useParams()
  const { notebooks, status } = useNotebooks()
  const notebook = notebooks.find((item) => item.id === notebookId)

  if (status === 'loading') return <PageLoader />

  if (!notebook) {
    return (
      <div className={styles.missing}>
        <EmptyState
          icon={<NotebookText size={26} />}
          title="Notebook not found"
          description="It may have been deleted, or the link is incorrect."
          action={<Link to="/notebooks">Back to My Notebooks</Link>}
        />
      </div>
    )
  }

  return <Workspace key={notebook.id} notebook={notebook} />
}
