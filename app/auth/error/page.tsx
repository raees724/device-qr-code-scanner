import { AlertTriangle } from 'lucide-react'
import Link from 'next/link'
import { AuthShell } from '@/components/auth/auth-shell'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export default function AuthErrorPage() {
  return (
    <AuthShell
      title="Something went wrong"
      description="We couldn&apos;t complete that request."
    >
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10">
          <AlertTriangle
            className="size-6 text-destructive"
            aria-hidden="true"
          />
        </div>
        <p className="text-sm text-muted-foreground text-pretty">
          The confirmation link may have expired or already been used. Try
          signing in, or request a new link by signing up again.
        </p>
        <Link
          href="/auth/login"
          className={cn(buttonVariants({ size: 'lg' }), 'w-full')}
        >
          Back to sign in
        </Link>
      </div>
    </AuthShell>
  )
}
