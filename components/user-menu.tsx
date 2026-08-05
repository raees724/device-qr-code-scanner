'use client'

import { LogOut } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/client'

export function UserMenu({ email }: { email?: string | null }) {
  const [signingOut, setSigningOut] = useState(false)
  const router = useRouter()

  const handleSignOut = async () => {
    setSigningOut(true)
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/auth/login')
    router.refresh()
  }

  return (
    <div className="flex items-center gap-2">
      {email ? (
        <span
          className="hidden max-w-[10rem] truncate text-xs text-muted-foreground sm:inline"
          title={email}
        >
          {email}
        </span>
      ) : null}
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={handleSignOut}
        disabled={signingOut}
        aria-label="Sign out"
        className="size-9 rounded-full border border-border bg-card"
      >
        <LogOut className="size-4" aria-hidden="true" />
      </Button>
    </div>
  )
}
