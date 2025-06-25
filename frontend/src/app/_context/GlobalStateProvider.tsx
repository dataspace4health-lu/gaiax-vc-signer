'use client'

import React, { createContext, useContext, useState, ReactNode } from 'react'

interface GlobalState {
  jwtToDecode?: string | null
  verifiedCredentials?: string | null
}

interface GlobalStateContextType {
  globalState: GlobalState
  updateGlobalState: (data: GlobalState) => void
}

const Context = createContext<GlobalStateContextType>({ globalState: {}, updateGlobalState: () => {} })

export const GlobalStateProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<GlobalState>({})
  const updateState = (data: GlobalState) => setState((currentValue) => ({ ...currentValue, ...data }))

  return <Context.Provider value={{ globalState: state, updateGlobalState: updateState }}>{children}</Context.Provider>
}

export const useGlobalState = () => useContext(Context)
