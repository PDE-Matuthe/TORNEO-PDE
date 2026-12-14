'use server'

import { redirect } from 'next/navigation'
import { createSupabaseServerClient } from '@/lib/supabase/server'

export interface AuthActionState {
  error?: string
}

export async function loginAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const email = String(formData.get('email') || '').trim()
  const password = String(formData.get('password') || '')
  const redirectTo = String(formData.get('redirectTo') || '/admin')

  if (!email || !password) {
    return { error: 'Email y contraseña requeridos.' }
  }

  const supabase = await createSupabaseServerClient()
  if (!supabase) {
    return { error: 'Supabase no está configurado en .env.local.' }
  }

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    return { error: 'Email o contraseña incorrectos.' }
  }

  const safeRedirect = redirectTo.startsWith('/admin') ? redirectTo : '/admin'
  redirect(safeRedirect)
}

export async function logoutAction() {
  const supabase = await createSupabaseServerClient()
  if (supabase) {
    await supabase.auth.signOut()
  }
  redirect('/')
}
