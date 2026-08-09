import { createContext, useContext, useReducer, useMemo, type ReactNode } from 'react'
import { createInitialState, demoReducer, type DemoAction, type DemoState } from './demoReducer'

const Ctx = createContext<{ state: DemoState; dispatch: React.Dispatch<DemoAction> } | null>(null)

export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(demoReducer, undefined, createInitialState)
  const value = useMemo(() => ({ state, dispatch }), [state])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useDemo() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useDemo outside provider')
  return v
}
