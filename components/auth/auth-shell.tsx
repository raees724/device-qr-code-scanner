import { QrCode } from 'lucide-react'
import type { ReactNode } from 'react'

type AuthShellProps = {
  title: string
  description: string
  children: ReactNode
  footer?: ReactNode
}

export function AuthShell({
  title,
  description,
  children,
  footer,
}: AuthShellProps) {
  return (
    <main className="flex min-h-svh w-full items-center justify-center bg-background p-6">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center gap-3 text-center">
          <div className="flex size-12 items-center justify-center rounded-2xl border border-border bg-card">
            <QrCode className="size-6 text-primary" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h1 className="text-xl font-semibold text-foreground text-balance">
              {title}
            </h1>
            <p className="text-sm text-muted-foreground text-pretty">
              {description}
            </p>
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          {children}
        </div>
        {footer ? (
          <div className="mt-4 text-center text-sm text-muted-foreground">
            {footer}
          </div>
        ) : null}
      </div>
    </main>
  )
}

const fieldClass =
  'h-11 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-none ring-ring/50 transition focus-visible:ring-2 disabled:opacity-60'

export function AuthField({
  id,
  label,
  ...props
}: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
      </label>
      <input id={id} className={fieldClass} {...props} />
    </div>
  )
}
