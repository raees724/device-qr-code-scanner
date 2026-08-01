'use client'

import { Scanner, type IScannerError } from '@yudiel/react-qr-scanner'
import { Camera, CameraOff, ScanLine, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'

type ScannerPanelProps = {
  scanning: boolean
  onStart: () => void
  onStop: () => void
  onDetect: (value: string) => void
  lastCaptured: string | null
  errorMessage: string | null
  onError: (message: string) => void
}

function friendlyError(error: IScannerError): string {
  switch (error.kind) {
    case 'permission-denied':
      return 'Camera access was blocked. Allow camera permission in your browser and try again.'
    case 'no-camera':
      return 'No camera was found on this device.'
    case 'in-use':
      return 'The camera is being used by another app. Close it and try again.'
    case 'insecure-context':
      return 'Camera access needs a secure (HTTPS) connection.'
    case 'unsupported':
      return 'This browser does not support camera scanning. Try Chrome or Safari.'
    default:
      return 'Could not start the camera. Please try again.'
  }
}

export function ScannerPanel({
  scanning,
  onStart,
  onStop,
  onDetect,
  lastCaptured,
  errorMessage,
  onError,
}: ScannerPanelProps) {
  return (
    <section
      aria-label="QR scanner"
      className="relative aspect-square w-full overflow-hidden rounded-3xl border border-border bg-secondary/60 shadow-sm"
    >
      {scanning ? (
        <>
          <Scanner
            onScan={(codes) => {
              const value = codes[0]?.rawValue
              if (value) onDetect(value)
            }}
            onError={(err) => onError(friendlyError(err as IScannerError))}
            scanDelay={350}
            sound={false}
            constraints={{ facingMode: 'environment' }}
            styles={{
              container: { width: '100%', height: '100%' },
              video: { width: '100%', height: '100%', objectFit: 'cover' },
            }}
            components={{ finder: false }}
          >
            {/* Viewfinder overlay */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="relative h-3/5 w-3/5">
                <span className="absolute left-0 top-0 h-8 w-8 rounded-tl-xl border-l-4 border-t-4 border-primary" />
                <span className="absolute right-0 top-0 h-8 w-8 rounded-tr-xl border-r-4 border-t-4 border-primary" />
                <span className="absolute bottom-0 left-0 h-8 w-8 rounded-bl-xl border-b-4 border-l-4 border-primary" />
                <span className="absolute bottom-0 right-0 h-8 w-8 rounded-br-xl border-b-4 border-r-4 border-primary" />
                <div className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 animate-pulse bg-primary/70" />
              </div>
            </div>
          </Scanner>

          {/* Status bar */}
          <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center gap-2 bg-gradient-to-b from-black/55 to-transparent px-4 py-3 text-sm font-medium text-white">
            <ScanLine className="size-4 shrink-0" aria-hidden="true" />
            <span>Point at a QR code — it captures automatically</span>
          </div>

          {/* Last captured toast */}
          {lastCaptured ? (
            <div
              key={lastCaptured}
              className="pointer-events-none absolute inset-x-4 bottom-16 flex animate-in fade-in slide-in-from-bottom-2 items-center gap-2 rounded-xl bg-primary px-3 py-2 text-sm font-medium text-primary-foreground shadow-lg"
              role="status"
            >
              <Zap className="size-4 shrink-0" aria-hidden="true" />
              <span className="truncate font-mono">{lastCaptured}</span>
            </div>
          ) : null}

          {/* Stop button */}
          <div className="absolute inset-x-0 bottom-0 flex justify-center p-4">
            <Button
              type="button"
              variant="secondary"
              onClick={onStop}
              className="pointer-events-auto gap-2 shadow-md"
            >
              <CameraOff className="size-4" aria-hidden="true" />
              Stop camera
            </Button>
          </div>
        </>
      ) : (
        <div className="flex h-full flex-col items-center justify-center gap-5 p-6 text-center">
          <div className="flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Camera className="size-8" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-balance">Ready to scan</h2>
            <p className="mx-auto max-w-xs text-pretty text-sm text-muted-foreground">
              Start the camera, then hold each device&apos;s QR code in view.
              Every code is added to your list automatically.
            </p>
          </div>
          {errorMessage ? (
            <p
              role="alert"
              className="max-w-xs rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              {errorMessage}
            </p>
          ) : null}
          <Button type="button" onClick={onStart} size="lg" className="gap-2">
            <Camera className="size-4" aria-hidden="true" />
            Start scanning
          </Button>
        </div>
      )}
    </section>
  )
}
