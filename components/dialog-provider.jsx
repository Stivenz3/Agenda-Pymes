"use client"

import React from 'react'
import CustomDialog, { useCustomDialog } from '@/components/ui/custom-dialog'

const DialogContext = React.createContext()

export const DialogProvider = ({ children }) => {
  const dialog = useCustomDialog()

  return (
    <DialogContext.Provider value={dialog}>
      {children}
      <CustomDialog {...dialog.dialog} onClose={dialog.hideDialog} />
    </DialogContext.Provider>
  )
}

export const useDialog = () => {
  const context = React.useContext(DialogContext)
  if (!context) {
    throw new Error('useDialog must be used within a DialogProvider')
  }
  return context
}
