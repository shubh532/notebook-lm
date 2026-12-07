import { useOutletContext } from 'react-router-dom'

export type AppOutletContext = {
  openCreateDialog: () => void
}

export function useAppOutlet(): AppOutletContext {
  return useOutletContext<AppOutletContext>()
}
