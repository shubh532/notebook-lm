import { useCallback, useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import AppHeader from '../components/layout/AppHeader'
import AppSidebar from '../components/layout/AppSidebar'
import ToastProvider from '../components/common/ToastProvider'
import CreateNotebookDialog from '../features/notebooks/components/CreateNotebookDialog'
import NotebooksProvider from '../features/notebooks/NotebooksProvider'
import type { AppOutletContext } from './useAppOutlet'
import styles from './AppLayout.module.css'

function Shell() {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)
  const { pathname } = useLocation()

  const openCreateDialog = useCallback(() => {
    setMobileOpen(false)
    setCreateOpen(true)
  }, [])

  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!mobileOpen) return
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') setMobileOpen(false)
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [mobileOpen])

  const outletContext: AppOutletContext = { openCreateDialog }

  return (
    <div className={styles.shell}>
      <AppSidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onToggleCollapse={() => setCollapsed((current) => !current)}
        onCloseMobile={() => setMobileOpen(false)}
        onNewNotebook={openCreateDialog}
      />

      <div className={styles.main}>
        <AppHeader onOpenNavigation={() => setMobileOpen(true)} />
        <main className={styles.content}>
          <Outlet context={outletContext} />
        </main>
      </div>

      <CreateNotebookDialog open={createOpen} onClose={() => setCreateOpen(false)} />
    </div>
  )
}

export default function AppLayout() {
  return (
    <ToastProvider>
      <NotebooksProvider>
        <Shell />
      </NotebooksProvider>
    </ToastProvider>
  )
}
