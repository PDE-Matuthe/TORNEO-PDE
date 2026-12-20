'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
} from 'react'

export type AuthMode = 'login' | 'register' | 'recover'
export type AuthPortalStatus = 'idle' | 'submitting' | 'error' | 'success'

export interface HudStep {
  code: string
  label: string
  done: boolean
  active: boolean
}

export interface PortalSignal {
  mode: AuthMode
  progress: number
  pulseEnergy: number
  shakeEnergy: number
  burstEnergy: number
  status: AuthPortalStatus
}

interface AuthPortalContextValue {
  mode: AuthMode
  nombre: string
  riotId: string
  email: string
  focusedField: string | null
  progress: number
  passwordScore: number
  status: AuthPortalStatus
  steps: HudStep[]
  signalRef: MutableRefObject<PortalSignal>
  setNombre: (v: string) => void
  setRiotId: (v: string) => void
  setEmail: (v: string) => void
  setFocusedField: (field: string | null) => void
  setProgress: (p: number) => void
  setPasswordScore: (score: number) => void
  setSteps: (steps: HudStep[]) => void
  setStatus: (status: AuthPortalStatus) => void
  triggerKeyPulse: () => void
}

const AuthPortalContext = createContext<AuthPortalContextValue | null>(null)

export function AuthPortalProvider({
  mode,
  children,
}: {
  mode: AuthMode
  children: React.ReactNode
}) {
  const [nombre, setNombreState] = useState('')
  const [riotId, setRiotIdState] = useState('')
  const [email, setEmailState] = useState('')
  const [focusedField, setFocusedField] = useState<string | null>(null)
  const [progress, setProgressState] = useState(0)
  const [passwordScore, setPasswordScore] = useState(0)
  const [status, setStatusState] = useState<AuthPortalStatus>('idle')
  const [steps, setSteps] = useState<HudStep[]>([])

  const signalRef = useRef<PortalSignal>({
    mode,
    progress: 0,
    pulseEnergy: 0,
    shakeEnergy: 0,
    burstEnergy: 0,
    status: 'idle',
  })

  useEffect(() => {
    signalRef.current.mode = mode
  }, [mode])

  const triggerKeyPulse = useCallback(() => {
    signalRef.current.pulseEnergy = Math.min(
      1.35,
      signalRef.current.pulseEnergy + 0.32
    )
  }, [])

  const setNombre = useCallback(
    (v: string) => {
      setNombreState(v)
      triggerKeyPulse()
    },
    [triggerKeyPulse]
  )

  const setRiotId = useCallback(
    (v: string) => {
      setRiotIdState(v)
      triggerKeyPulse()
    },
    [triggerKeyPulse]
  )

  const setEmail = useCallback(
    (v: string) => {
      setEmailState(v)
      triggerKeyPulse()
    },
    [triggerKeyPulse]
  )

  const setProgress = useCallback((p: number) => {
    const clamped = Math.max(0, Math.min(1, p))
    setProgressState(clamped)
    signalRef.current.progress = clamped
  }, [])

  const setStatus = useCallback((next: AuthPortalStatus) => {
    setStatusState(next)
    signalRef.current.status = next
    if (next === 'error') {
      signalRef.current.shakeEnergy = 1.0
    } else if (next === 'submitting' || next === 'success') {
      signalRef.current.burstEnergy = 1.0
    }
  }, [])

  const value = useMemo<AuthPortalContextValue>(
    () => ({
      mode,
      nombre,
      riotId,
      email,
      focusedField,
      progress,
      passwordScore,
      status,
      steps,
      signalRef,
      setNombre,
      setRiotId,
      setEmail,
      setFocusedField,
      setProgress,
      setPasswordScore,
      setSteps,
      setStatus,
      triggerKeyPulse,
    }),
    [
      mode,
      nombre,
      riotId,
      email,
      focusedField,
      progress,
      passwordScore,
      status,
      steps,
      setNombre,
      setRiotId,
      setEmail,
      setProgress,
      setStatus,
      triggerKeyPulse,
    ]
  )

  return (
    <AuthPortalContext.Provider value={value}>
      {children}
    </AuthPortalContext.Provider>
  )
}

export function useAuthPortal() {
  const ctx = useContext(AuthPortalContext)
  if (!ctx) {
    throw new Error('useAuthPortal debe usarse dentro de AuthPortalProvider')
  }
  return ctx
}
