'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { isAdminUser } from '@/lib/local-db/auth-constants'

export interface AuthActionState {
  error?: string
  success?: string
}

function getSafeRedirectPath(raw: string, userIsAdmin: boolean): string {
  const trimmed = raw.trim()
  if (trimmed && trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    if (trimmed.startsWith('/admin') && !userIsAdmin) {
      return '/'
    }
    return trimmed
  }
  return userIsAdmin ? '/admin' : '/'
}

export async function loginAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const email = String(formData.get('email') || '').trim()
  const password = String(formData.get('password') || '')
  const redirectTo = String(formData.get('redirectTo') || '')

  if (!email || !password) {
    return { error: 'Email y contraseña requeridos.' }
  }

  const supabase = await createSupabaseServerClient()
  if (!supabase) {
    return { error: 'Base de datos no configurada en .env.local.' }
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error || !data.user) {
    return { error: 'Email o contraseña incorrectos.' }
  }

  const userIsAdmin = isAdminUser(data.user)
  redirect(getSafeRedirectPath(redirectTo, userIsAdmin))
}

export async function registerAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const nombre = String(formData.get('nombre') || '').trim()
  const riotId = String(formData.get('riot_id') || '').trim()
  const email = String(formData.get('email') || '').trim().toLowerCase()
  const password = String(formData.get('password') || '')
  const confirmPassword = String(formData.get('confirm_password') || '')
  const acceptTerms = formData.get('accept_terms') === 'on'
  const redirectTo = String(formData.get('redirectTo') || '')

  if (nombre.length < 2) {
    return { error: 'Ingresa un nombre o apodo de al menos 2 caracteres.' }
  }

  if (!email || !email.includes('@')) {
    return { error: 'Ingresa un correo electrónico válido.' }
  }

  if (password.length < 8) {
    return { error: 'La contraseña debe tener al menos 8 caracteres.' }
  }

  if (password !== confirmPassword) {
    return { error: 'Las contraseñas no coinciden.' }
  }

  if (!acceptTerms) {
    return { error: 'Debes aceptar las reglas de competencia para continuar.' }
  }

  const supabase = await createSupabaseServerClient()
  if (!supabase) {
    return { error: 'Base de datos no configurada en .env.local.' }
  }

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        nombre,
        riot_id: riotId || null,
        rol: 'USER',
      },
    },
  })

  if (error) {
    if (error.message.toLowerCase().includes('already')) {
      return { error: 'Este correo ya está registrado. Intenta iniciar sesión.' }
    }
    return { error: error.message }
  }

  // En Supabase real con confirmación por correo habilitada, session viene null.
  if (data.user && !data.session) {
    return {
      success: '¡Cuenta creada! Revisa tu correo electrónico para confirmar tu acceso.',
    }
  }

  redirect(getSafeRedirectPath(redirectTo, false))
}

export async function recoverPasswordAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const email = String(formData.get('email') || '').trim().toLowerCase()

  if (!email || !email.includes('@')) {
    return { error: 'Ingresa un correo electrónico válido.' }
  }

  const supabase = await createSupabaseServerClient()
  if (!supabase) {
    return { error: 'Base de datos no configurada en .env.local.' }
  }

  const { error } = await supabase.auth.resetPasswordForEmail(email)
  if (error) {
    return { error: error.message }
  }

  return {
    success:
      'Si el correo está registrado, te enviamos un enlace para restablecer tu contraseña.',
  }
}

export async function logoutAction() {
  const supabase = await createSupabaseServerClient()
  if (supabase) {
    await supabase.auth.signOut()
  }
  revalidatePath('/', 'layout')
  redirect('/')
}
