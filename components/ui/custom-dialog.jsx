"use client"

import React from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { CheckCircle, AlertCircle, Info, XCircle, Mail, Lock, Calendar } from 'lucide-react'

const CustomDialog = ({ 
  isOpen, 
  onClose, 
  type = 'info', 
  title, 
  message, 
  confirmText = 'Aceptar', 
  cancelText = 'Cancelar',
  onConfirm,
  showCancel = false,
  icon: CustomIcon
}) => {
  const getIcon = () => {
    if (CustomIcon) return <CustomIcon className="w-6 h-6" />
    
    switch (type) {
      case 'success':
        return <CheckCircle className="w-6 h-6 text-green-500" />
      case 'error':
        return <XCircle className="w-6 h-6 text-red-500" />
      case 'warning':
        return <AlertCircle className="w-6 h-6 text-yellow-500" />
      case 'email':
        return <Mail className="w-6 h-6 text-primary" />
      case 'security':
        return <Lock className="w-6 h-6 text-primary" />
      case 'booking':
        return <Calendar className="w-6 h-6 text-primary" />
      default:
        return <Info className="w-6 h-6 text-primary" />
    }
  }

  const getTitleColor = () => {
    switch (type) {
      case 'success':
        return 'text-green-600 dark:text-green-400'
      case 'error':
        return 'text-red-600 dark:text-red-400'
      case 'warning':
        return 'text-yellow-600 dark:text-yellow-400'
      default:
        return 'text-foreground'
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="text-center">
          <div className="flex justify-center mb-4">
            {getIcon()}
          </div>
          <DialogTitle className={`text-xl font-bold ${getTitleColor()}`}>
            {title}
          </DialogTitle>
          {message && (
            <DialogDescription className="text-muted-foreground text-sm leading-relaxed mt-2">
              {message}
            </DialogDescription>
          )}
        </DialogHeader>
        
        <div className="flex gap-3 justify-center mt-6">
          {showCancel && (
            <Button 
              variant="outline" 
              onClick={onClose}
              className="flex-1"
            >
              {cancelText}
            </Button>
          )}
          <Button 
            onClick={onConfirm || onClose}
            className="flex-1"
          >
            {confirmText}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// Hook para usar el diálogo personalizado
export const useCustomDialog = () => {
  const [dialog, setDialog] = React.useState({
    isOpen: false,
    type: 'info',
    title: '',
    message: '',
    confirmText: 'Aceptar',
    cancelText: 'Cancelar',
    onConfirm: null,
    showCancel: false,
    icon: null
  })

  const showDialog = (options) => {
    setDialog({
      isOpen: true,
      type: 'info',
      title: '',
      message: '',
      confirmText: 'Aceptar',
      cancelText: 'Cancelar',
      onConfirm: null,
      showCancel: false,
      icon: null,
      ...options
    })
  }

  const hideDialog = () => {
    setDialog(prev => ({ ...prev, isOpen: false }))
  }

  const showAlert = (message, title = 'Información', type = 'info') => {
    showDialog({ title, message, type })
  }

  const showConfirm = (message, title = 'Confirmar', onConfirm) => {
    showDialog({ 
      title, 
      message, 
      type: 'warning', 
      showCancel: true, 
      onConfirm: () => {
        onConfirm()
        hideDialog()
      }
    })
  }

  const showSuccess = (message, title = '¡Éxito!') => {
    showDialog({ title, message, type: 'success' })
  }

  const showError = (message, title = 'Error') => {
    showDialog({ title, message, type: 'error' })
  }

  const showWarning = (message, title = 'Advertencia') => {
    showDialog({ title, message, type: 'warning' })
  }

  const showEmailVerification = (email) => {
    showDialog({
      title: 'Verificación de Email',
      message: `Hemos enviado un email de verificación a ${email}\n\nPor favor revisa tu bandeja de entrada y haz clic en el enlace para activar tu cuenta.`,
      type: 'email',
      confirmText: 'Entendido'
    })
  }

  const showPasswordReset = (email) => {
    showDialog({
      title: 'Enlace de Recuperación Enviado',
      message: `Hemos enviado un enlace de recuperación a ${email}\n\nRevisa tu bandeja de entrada y haz clic en el enlace para restablecer tu contraseña.\n\nSi no ves el email, revisa tu carpeta de spam.`,
      type: 'security',
      confirmText: 'Entendido'
    })
  }

  const showBookingSuccess = (businessName) => {
    showDialog({
      title: '¡Reserva Confirmada!',
      message: `Tu reserva en ${businessName} ha sido confirmada exitosamente.\n\nRecibirás un recordatorio antes de tu cita.`,
      type: 'booking',
      confirmText: 'Ver mis citas'
    })
  }

  return {
    dialog,
    showDialog,
    hideDialog,
    showAlert,
    showConfirm,
    showSuccess,
    showError,
    showWarning,
    showEmailVerification,
    showPasswordReset,
    showBookingSuccess
  }
}

export default CustomDialog
