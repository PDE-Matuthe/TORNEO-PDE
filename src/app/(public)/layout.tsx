import { Navbar, type NavbarUser } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { isAdminUser } from '@/lib/local-db/auth-constants'

export default async function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  let navUser: NavbarUser | null = null

  const supabase = await createSupabaseServerClient()
  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (user) {
      const meta = user.user_metadata ?? {}
      const candidates = [
        meta.nombre,
        meta.custom_claims?.global_name,
        meta.full_name,
        meta.name,
        meta.preferred_username,
      ]
      const foundName = candidates.find(
        (c): c is string => typeof c === 'string' && c.trim().length > 0
      )
      const nombre = foundName
        ? foundName.trim()
        : user.email
          ? user.email.split('@')[0]
          : 'Capitán'
      const avatarUrl =
        typeof meta.avatar_url === 'string' && meta.avatar_url.trim()
          ? meta.avatar_url.trim()
          : typeof meta.picture === 'string' && meta.picture.trim()
            ? meta.picture.trim()
            : null
      navUser = {
        email: user.email || '',
        nombre,
        avatarUrl,
        isAdmin: isAdminUser(user),
      }
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-brand-bg text-brand-gray">
      <Navbar user={navUser} />
      <main className="flex-grow">{children}</main>
      <Footer />
    </div>
  )
}
