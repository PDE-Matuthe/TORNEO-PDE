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

    if (user && user.email) {
      const metaNombre = user.user_metadata?.nombre
      const nombre =
        typeof metaNombre === 'string' && metaNombre.trim()
          ? metaNombre.trim()
          : user.email.split('@')[0]
      navUser = {
        email: user.email,
        nombre,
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
