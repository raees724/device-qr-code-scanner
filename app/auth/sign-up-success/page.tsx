import { MailCheck } from 'lucide-react'
import Link from 'next/link'
import { AuthShell } from '@/components/auth/auth-shell'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export default function SignUpSuccessPage() {
  return (
    <AuthShell
      title="Check your email"
      description="We&apos;ve sent you a confirmation link to finish setting up your account."
    >
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-primary/10">
          <MailCheck className="size-6 text-primary" aria-hidden="true" />
        </div>
        <p className="text-sm text-muted-foreground text-pretty">
          Click the link in the email to confirm your address, then sign in to
          start saving scan lists. If you don&apos;t see it, check your spam
          folder.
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
