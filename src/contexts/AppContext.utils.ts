import React from 'react'

export interface AppContextType {
  sidebarOpen: boolean
  toggleSidebar: () => void
}

export const defaultAppContext: AppContextType = {
  sidebarOpen: false,
  toggleSidebar: () => {},
}

export const AppContext = React.createContext<AppContextType>(defaultAppContext)

export const useAppContext = () => React.useContext(AppContext)
