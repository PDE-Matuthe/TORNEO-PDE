import { AlertTriangle } from 'lucide-react'

export function SetupNotice() {
  return (
    <div className="max-w-4xl mx-auto my-8 px-4">
      <div className="rounded-xl border border-brand-cream/40 bg-brand-surface p-6 flex items-start gap-4 shadow-lg">
        <AlertTriangle className="w-6 h-6 text-brand-cream-bright shrink-0 mt-0.5" />
        <div className="space-y-1 text-sm">
          <h3 className="font-black uppercase tracking-wider text-brand-cream-bright">
            Configuración de Supabase pendiente
          </h3>
          <p className="text-brand-cream-muted">
            Completa{' '}
            <code className="text-brand-cream-bright bg-brand-surface-alt px-1.5 py-0.5 rounded border border-brand-border">
              NEXT_PUBLIC_SUPABASE_URL
            </code>{' '}
            y{' '}
            <code className="text-brand-cream-bright bg-brand-surface-alt px-1.5 py-0.5 rounded border border-brand-border">
              NEXT_PUBLIC_SUPABASE_ANON_KEY
            </code>{' '}
            en{' '}
            <code className="text-brand-cream-bright bg-brand-surface-alt px-1.5 py-0.5 rounded border border-brand-border">
              .env.local
            </code>{' '}
            (o en Vercel) y ejecuta{' '}
            <code className="text-brand-cream-bright bg-brand-surface-alt px-1.5 py-0.5 rounded border border-brand-border">
              supabase/migrations/0001_init_torneo_pde.sql
            </code>
            .
          </p>
        </div>
      </div>
    </div>
  )
}
