import { NavLink } from 'react-router-dom'
import {
  BookOpen,
  Clock,
  House,
  NotebookText,
  PanelLeftClose,
  PanelLeftOpen,
  LogOut,
  Settings,
  Star,
  Trash2,
  X,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import Avatar from '../common/Avatar'
import IconButton from '../common/IconButton'
import ThemeToggle from '../common/ThemeToggle'
import { useToast } from '../common/useToast'
import { cx } from '../ui/cx'
import { useAuth } from '../../auth/useAuth'
import styles from './AppSidebar.module.css'

type NavItem = { to: string; label: string; icon: LucideIcon; end?: boolean }

const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Home', icon: House, end: true },
  { to: '/notebooks', label: 'My Notebooks', icon: BookOpen },
  { to: '/recent', label: 'Recent', icon: Clock },
  { to: '/starred', label: 'Starred', icon: Star },
  { to: '/trash', label: 'Trash', icon: Trash2 },
  { to: '/settings', label: 'Settings', icon: Settings },
]

type AppSidebarProps = {
  collapsed: boolean
  mobileOpen: boolean
  onToggleCollapse: () => void
  onCloseMobile: () => void
}

export default function AppSidebar({
  collapsed,
  mobileOpen,
  onToggleCollapse,
  onCloseMobile,
}: AppSidebarProps) {
  const { user, logout } = useAuth()
  const toast = useToast()
  const fullName = user ? `${user.firstName} ${user.lastName}` : 'Account'

  async function handleLogout() {
    try {
      await logout()
    } catch {
      toast.error('Could not sign you out. Please try again.')
    }
  }

  return (
    <>
      {mobileOpen && <div className={styles.overlay} onClick={onCloseMobile} aria-hidden="true" />}

      <aside
        className={cx(styles.sidebar, collapsed && styles.collapsed, mobileOpen && styles.open)}
        aria-label="Primary"
      >
        <div className={styles.top}>
          <NavLink to="/" className={styles.brand} aria-label="Notebook-LM home">
            <span className={styles.logo} aria-hidden="true">
              <NotebookText size={20} />
            </span>
            <span className={styles.brandName}>Notebook-LM</span>
          </NavLink>

          <IconButton
            label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className={styles.collapseToggle}
            onClick={onToggleCollapse}
          >
            {collapsed ? (
              <PanelLeftOpen size={18} aria-hidden="true" />
            ) : (
              <PanelLeftClose size={18} aria-hidden="true" />
            )}
          </IconButton>
          <IconButton label="Close menu" className={styles.closeButton} onClick={onCloseMobile}>
            <X size={18} aria-hidden="true" />
          </IconButton>
        </div>

        <nav className={styles.nav} aria-label="Main navigation">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => cx(styles.link, isActive && styles.active)}
              aria-label={label}
              title={collapsed ? label : undefined}
            >
              <Icon size={19} aria-hidden="true" />
              <span className={styles.label}>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className={styles.footerActions}>
          <ThemeToggle />
          <IconButton label="Log out" onClick={handleLogout}>
            <LogOut size={18} aria-hidden="true" />
          </IconButton>
        </div>

        <NavLink to="/profile" className={styles.profile} aria-label="My profile">
          <Avatar name={fullName} />
          <span className={cx(styles.profileText, styles.label)}>
            <span className={styles.profileName}>{fullName}</span>
            <span className={styles.profileEmail}>{user?.email}</span>
          </span>
        </NavLink>
      </aside>
    </>
  )
}
