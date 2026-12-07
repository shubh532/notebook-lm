import { Fragment } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Bell, ChevronRight, LogOut, Menu as MenuIcon, Settings, User } from 'lucide-react'
import Avatar from '../common/Avatar'
import IconButton from '../common/IconButton'
import Menu from '../common/Menu'
import type { MenuItem } from '../common/Menu'
import SearchInput from '../common/SearchInput'
import { useToast } from '../common/useToast'
import { useAuth } from '../../auth/useAuth'
import { useNotebooks } from '../../features/notebooks/useNotebooks'
import { useSearchQuery } from '../../features/notebooks/utils/useSearchQuery'
import styles from './AppHeader.module.css'

type Crumb = { label: string; to?: string }

const DASHBOARD_PATHS = ['/', '/notebooks', '/recent', '/starred']

const STATIC_TITLES: Record<string, string> = {
  '/': 'Home',
  '/notebooks': 'My Notebooks',
  '/recent': 'Recent',
  '/starred': 'Starred',
  '/trash': 'Trash',
  '/settings': 'Settings',
  '/profile': 'My Profile',
}

type AppHeaderProps = {
  onOpenNavigation: () => void
}

export default function AppHeader({ onOpenNavigation }: AppHeaderProps) {
  const { user, logout } = useAuth()
  const { notebooks } = useNotebooks()
  const toast = useToast()
  const location = useLocation()
  const navigate = useNavigate()
  const [query, setQuery] = useSearchQuery()

  const fullName = user ? `${user.firstName} ${user.lastName}` : 'Account'

  function buildCrumbs(): Crumb[] {
    const staticTitle = STATIC_TITLES[location.pathname]
    if (staticTitle) return [{ label: staticTitle }]

    if (location.pathname.startsWith('/notebooks/')) {
      const id = location.pathname.split('/')[2]
      const notebook = notebooks.find((item) => item.id === id)
      return [{ label: 'My Notebooks', to: '/notebooks' }, { label: notebook?.title ?? 'Notebook' }]
    }
    return [{ label: 'Notebook-LM' }]
  }

  function handleSearchChange(value: string) {
    if (DASHBOARD_PATHS.includes(location.pathname)) {
      setQuery(value)
      return
    }
    navigate({ pathname: '/notebooks', search: value ? `?q=${encodeURIComponent(value)}` : '' })
  }

  async function handleLogout() {
    try {
      await logout()
    } catch {
      toast.error('Could not sign you out. Please try again.')
    }
  }

  const profileItems: MenuItem[] = [
    { label: 'My Profile', icon: <User size={16} aria-hidden="true" />, onSelect: () => navigate('/profile') },
    { label: 'Settings', icon: <Settings size={16} aria-hidden="true" />, onSelect: () => navigate('/settings') },
    { label: 'Logout', icon: <LogOut size={16} aria-hidden="true" />, onSelect: handleLogout, danger: true },
  ]

  const crumbs = buildCrumbs()

  return (
    <header className={styles.header}>
      <IconButton label="Open menu" className={styles.menuButton} onClick={onOpenNavigation}>
        <MenuIcon size={20} aria-hidden="true" />
      </IconButton>

      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        {crumbs.map((crumb, index) => (
          <Fragment key={crumb.label}>
            {index > 0 && <ChevronRight size={14} className={styles.separator} aria-hidden="true" />}
            {crumb.to ? (
              <Link to={crumb.to} className={styles.crumbLink}>
                {crumb.label}
              </Link>
            ) : (
              <span className={styles.current} aria-current="page">
                {crumb.label}
              </span>
            )}
          </Fragment>
        ))}
      </nav>

      <SearchInput
        className={styles.search}
        value={DASHBOARD_PATHS.includes(location.pathname) ? query : ''}
        onChange={handleSearchChange}
        label="Search"
        placeholder="Search notebooks..."
      />

      <div className={styles.actions}>
        <Menu
          label="Notifications"
          items={[]}
          emptyText="You're all caught up."
          renderTrigger={(triggerProps) => (
            <IconButton label="Notifications" {...triggerProps}>
              <Bell size={19} aria-hidden="true" />
            </IconButton>
          )}
        />

        <Menu
          label="Account"
          items={profileItems}
          header={
            <div className={styles.profileHeader}>
              <strong>{fullName}</strong>
              <span>{user?.email}</span>
            </div>
          }
          renderTrigger={(triggerProps) => (
            <button type="button" className={styles.avatarButton} aria-label="Account menu" {...triggerProps}>
              <Avatar name={fullName} size="sm" />
            </button>
          )}
        />
      </div>
    </header>
  )
}
