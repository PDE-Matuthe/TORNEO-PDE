# Torneo PDE v2 — Punilla Deers Esports

Portal oficial y panel administrativo para la gestión de torneos de **League of Legends** en formato eliminación directa **Octavos Bo1**, desarrollado con **Next.js (App Router) + TypeScript + Tailwind CSS + Supabase** y preparado para desplegar en **Vercel**.

---

## Requisitos Previos
- Node.js 20+ (`npm install`)
- Una cuenta gratuita en [Supabase](https://supabase.com)
- Una cuenta en [Vercel](https://vercel.com)

---

## 1. Configurar la Base de Datos en Supabase

1. Crea un proyecto nuevo en Supabase.
2. Abre **SQL Editor** en el dashboard de Supabase y ejecuta completo el archivo:
   `supabase/migrations/0001_init_torneo_pde.sql`
   Esto crea todas las tablas (`torneos`, `equipos`, `torneo_equipos`, `jugadores`, `partidas`, `estadisticas`), las funciones RPC (`activar_torneo`, `get_mvp_ranking`), las políticas de seguridad RLS y el bucket `team-logos`.

## 2. Configurar Autenticación de Administradores

Este sistema no tiene registro público: solo los administradores creados manualmente en Supabase pueden acceder a `/admin`.

1. En el dashboard de Supabase ve a **Authentication → Providers → Email**.
2. Desactiva la opción **Allow new users to sign up** (para bloquear registros públicos).
3. Ve a **Authentication → Users → Add user → Create new user** y crea las cuentas de tus administradores.

## 3. Variables de Entorno

Copia `.env.example` a `.env.local` para desarrollo local:

```bash
cp .env.example .env.local
```

Completa con los valores de **Project Settings → API** en Supabase:

```env
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-anon-key
YOUTUBE_CHANNEL_ID=UCtGaMEQCeCmmSiiYGWXFAhg
NEXT_PUBLIC_STREAM_URL=https://www.twitch.tv/nachopunto2
RIOT_API_KEY=
```

## 4. Desarrollo Local

```bash
npm install
npm run dev
```

Abre `http://localhost:3000`.

## 5. Despliegue en Vercel

1. Sube la rama `v2-nextjs` a GitHub.
2. En Vercel, importa el repositorio y selecciona la rama `v2-nextjs` (o promuévela a `main`).
3. Carga las mismas variables de entorno (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, etc.) en **Settings → Environment Variables**.
4. Haz clic en **Deploy**.
