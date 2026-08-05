import { QrListBuilder } from '@/components/qr-list-builder'
import { createClient } from '@/lib/supabase/server'

export default async function Page() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  return (
    <main className="min-h-dvh bg-background">
      <QrListBuilder userEmail={user?.email} />
    </main>
  )
}
