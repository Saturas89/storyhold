import { createContext, useContext } from 'react'
import type { AppMode } from '../types'

export interface AppModeContextValue {
  appMode: AppMode | undefined
  setAppMode: (mode: AppMode) => void
  isSimple: boolean
}

export const AppModeContext = createContext<AppModeContextValue>({
  appMode: undefined,
  setAppMode: () => {},
  isSimple: false,
})

export function useAppMode() {
  return useContext(AppModeContext)
}
