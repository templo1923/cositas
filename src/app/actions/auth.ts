'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'

const friendlyAuthError = (code?: string, message?: string) => {
  switch (code) {
    case 'invalid_credentials':
      return 'Correo o contraseña incorrectos.'
    case 'email_not_confirmed':
      return 'Debes confirmar tu correo antes de iniciar sesión.'
    case 'user_not_found':
      return 'No existe una cuenta con ese correo.'
    case 'invalid_api_key':
      return 'Configuración de Supabase inválida: revisa NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY en Vercel.'
    case 'over_email_send_rate_limit':
      return 'Demasiados intentos. Espera unos minutos e intenta de nuevo.'
    default:
      return message || 'No se pudo iniciar sesión.'
  }
}

export async function login(formData: FormData) {
  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  const password = String(formData.get('password') ?? '')
  let failure: string | null = null

  try {
    const supabase = await createClient()
    const { error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      console.error('[Atendia] Login failed', {
        code: error.code,
        status: error.status,
        message: error.message,
      })
      failure = friendlyAuthError(error.code, error.message)
    }
  } catch (error) {
    console.error('[Atendia] Login crashed', error)
    failure =
      error instanceof Error ? error.message : 'No se pudo conectar con Supabase.'
  }

  if (failure) {
    return { ok: false, error: failure }
  }

  revalidatePath('/', 'layout')
  redirect('/dashboard')
}

export async function signup(formData: FormData) {
  const supabase = await createClient()

  const data = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
    options: {
      data: {
        first_name: formData.get('first_name') as string,
        company_name: formData.get('company_name') as string,
      }
    }
  }

  const { error } = await supabase.auth.signUp(data)

  if (error) {
    return { ok: false, error: error.message }
  }

  revalidatePath('/', 'layout')
  redirect('/dashboard')
}

export async function logout() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}

export async function getSessionUser() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  return {
    email: user.email ?? '',
    firstName: (user.user_metadata?.first_name || user.user_metadata?.full_name?.split(' ')[0] || 'Usuario') as string,
    companyName: (user.user_metadata?.company_name || '') as string,
  }
}
