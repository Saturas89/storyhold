import type { ReactNode } from 'react'
import { AppDataContext, type AppData } from '../hooks/useAppData'

export function AppDataProvider({ value, children }: { value: AppData; children: ReactNode }) {
  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>
}
