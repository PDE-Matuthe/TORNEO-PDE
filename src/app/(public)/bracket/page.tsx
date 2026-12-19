import { redirect } from 'next/navigation'

export default function BracketRedirectPage() {
  redirect('/calendario?vista=bracket')
}
