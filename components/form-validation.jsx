"use client"

import { useState, useEffect } from 'react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { CheckCircle, XCircle, AlertCircle } from 'lucide-react'

// Validaciones en tiempo real
export const useFormValidation = () => {
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})

  const validateEmail = (email) => {
    if (!email) return null
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email) ? null : 'Formato de email inválido'
  }

  const validatePhone = (phone) => {
    if (!phone) return null
    const phoneRegex = /^[0-9\s\-\+\(\)]+$/
    return phoneRegex.test(phone) ? null : 'Solo se permiten números y espacios'
  }

  const validatePassword = (password) => {
    if (!password) return null
    if (password.length < 6) return 'La contraseña debe tener al menos 6 caracteres'
    return null
  }

  const validateName = (name) => {
    if (!name) return null
    if (name.trim().length < 2) return 'El nombre debe tener al menos 2 caracteres'
    return null
  }

  const validateField = (name, value) => {
    switch (name) {
      case 'email':
        return validateEmail(value)
      case 'phone':
        return validatePhone(value)
      case 'password':
        return validatePassword(value)
      case 'name':
        return validateName(value)
      default:
        return null
    }
  }

  const handleBlur = (e) => {
    const { name, value } = e.target
    setTouched(prev => ({ ...prev, [name]: true }))
    
    const error = validateField(name, value)
    setErrors(prev => ({ ...prev, [name]: error }))
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    
    // Solo validar en tiempo real si el campo ya fue tocado
    if (touched[name]) {
      const error = validateField(name, value)
      setErrors(prev => ({ ...prev, [name]: error }))
    }
  }

  const hasErrors = Object.values(errors).some(error => error !== null)
  const isFieldValid = (fieldName) => touched[fieldName] && !errors[fieldName]
  const isFieldInvalid = (fieldName) => touched[fieldName] && errors[fieldName]

  return {
    errors,
    touched,
    handleBlur,
    handleChange,
    hasErrors,
    isFieldValid,
    isFieldInvalid,
    setErrors
  }
}

// Componente para mostrar errores de validación
export const ValidationError = ({ error, className = "" }) => {
  if (!error) return null
  
  return (
    <Alert variant="destructive" className={`mt-1 ${className}`}>
      <XCircle className="h-4 w-4" />
      <AlertDescription className="text-sm">
        {error}
      </AlertDescription>
    </Alert>
  )
}

// Componente para mostrar estado de validación
export const ValidationStatus = ({ isValid, isInvalid, className = "" }) => {
  if (isValid) {
    return (
      <div className={`flex items-center gap-1 text-green-600 text-xs mt-1 ${className}`}>
        <CheckCircle className="h-3 w-3" />
        <span>Válido</span>
      </div>
    )
  }
  
  if (isInvalid) {
    return (
      <div className={`flex items-center gap-1 text-red-600 text-xs mt-1 ${className}`}>
        <AlertCircle className="h-3 w-3" />
        <span>Revisar</span>
      </div>
    )
  }
  
  return null
}
