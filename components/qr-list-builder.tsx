'use client'

import { useCallback, useRef, useState } from 'react'
import Link from 'next/link'
import { History, Plus, QrCode } from 'lucide-react'
import { useSWRConfig } from 'swr'
import { Button, buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { ScannerPanel } from '@/components/scanner-panel'
import { ResultList, type ScanItem } from '@/components/result-list'
import { CustomerSelector } from '@/components/customer-selector'
import { ThemeToggle } from '@/components/theme-toggle'
import { UserMenu } from '@/components/user-menu'
import { saveScanList, type Customer } from '@/lib/scans'

function playTing() {
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext
    if (!Ctx) return
    const ctx = new Ctx()
    const now = ctx.currentTime

    const master = ctx.createGain()
    master.gain.value = 1
    master.connect(ctx.destination)

    // Bright bell-like "ting": a fundamental plus a higher partial that
    // decays quickly for a crisp, pleasant confirmation chime.
    const partials: Array<{ freq: number; level: number }> = [
      { freq: 1568, level: 0.12 }, // G6 fundamental
      { freq: 3136, level: 0.05 }, // one octave up (shimmer)
    ]

    for (const { freq, level } of partials) {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.value = freq
      gain.gain.setValueAtTime(0.0001, now)
      gain.gain.exponentialRampToValueAtTime(level, now + 0.008) // fast attack
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45) // bell decay
      osc.connect(gain)
      gain.connect(master)
      osc.start(now)
      osc.stop(now + 0.5)
    }

    window.setTimeout(() => ctx.close(), 600)
  } catch {
    /* audio not available */
  }
}

export function QrListBuilder({ userEmail }: { userEmail?: string | null }) {
  const { mutate } = useSWRConfig()
  const [items, setItems] = useState<ScanItem[]>([])
  const [scanning, setScanning] = useState(false)
  const [lastCaptured, setLastCaptured] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [manualValue, setManualValue] = useState('')

  const [customer, setCustomer] = useState<Customer | null>(null)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  // Prevent the same code being added many times while it stays in view.
  const recentRef = useRef<{ value: string; time: number } | null>(null)

  const addValue = useCallback((raw: string, fromScan: boolean) => {
    const value = raw.trim()
    if (!value) return

    setItems((prev) => {
      // Duplicates are always skipped.
      if (prev.some((item) => item.value === value)) {
        return prev
      }
      return [
        ...prev,
        { id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, value },
      ]
    })

    if (fromScan) {
      setLastCaptured(value)
      playTing()
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate?.(60)
      }
    }
    setCopied(false)
    setSaved(false)
  }, [])

  const handleDetect = useCallback(
    (value: string) => {
      const now = Date.now()
      const recent = recentRef.current
      // Ignore the exact same value fired again within 1.2s.
      if (recent && recent.value === value && now - recent.time < 1200) return
      recentRef.current = { value, time: now }
      addValue(value, true)
    },
    [addValue],
  )

  const handleCopy = useCallback(async () => {
    if (items.length === 0) return
    const text = items.map((item) => item.value).join('\n')
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      // Fallback for browsers without clipboard API.
      const area = document.createElement('textarea')
      area.value = text
      document.body.appendChild(area)
      area.select()
      document.execCommand('copy')
      document.body.removeChild(area)
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2000)
  }, [items])

  const handleExport = useCallback(() => {
    if (items.length === 0) return
    const text = items.map((item) => item.value).join('\n')
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `scanned-list-${new Date().toISOString().slice(0, 10)}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }, [items])

  const handleClear = useCallback(() => {
    setItems([])
    setLastCaptured(null)
    setCopied(false)
    setSaved(false)
    setSaveError(null)
    recentRef.current = null
  }, [])

  const handleRemove = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id))
    setSaved(false)
  }, [])

  const handleManualAdd = useCallback(
    (event: React.FormEvent) => {
      event.preventDefault()
      addValue(manualValue, false)
      setManualValue('')
    },
    [addValue, manualValue],
  )

  const handleSave = useCallback(async () => {
    if (!customer || items.length === 0) return
    setSaving(true)
    setSaveError(null)
    try {
      await saveScanList(
        customer.id,
        items.map((item) => item.value),
      )
      // Refresh any history views that are listening.
      await mutate(
        (key) => Array.isArray(key) && key[0] === 'scan-lists',
        undefined,
        { revalidate: true },
      )
      setSaved(true)
      // Start a fresh list for the next batch.
      setItems([])
      setLastCaptured(null)
      recentRef.current = null
      window.setTimeout(() => setSaved(false), 2500)
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Could not save list')
    } finally {
      setSaving(false)
    }
  }, [customer, items, mutate])

  const saveHint = !customer
    ? 'Select a customer to save this list.'
    : saveError

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-5 px-4 pb-10 pt-6 sm:pt-10">
      <header className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <QrCode className="size-5" aria-hidden="true" />
          </div>
          <h1 className="min-w-0 flex-1 truncate text-xl font-semibold leading-tight tracking-tight">
            QR List Builder
          </h1>
          <div className="flex shrink-0 items-center gap-1.5">
            <Link
              href="/history"
              aria-label="View saved history"
              className={cn(
                buttonVariants({ variant: 'ghost', size: 'icon' }),
                'size-9 rounded-full border border-border bg-card',
              )}
            >
              <History className="size-4" aria-hidden="true" />
            </Link>
            <ThemeToggle />
            <UserMenu email={userEmail} />
          </div>
        </div>
        <p className="truncate text-sm text-muted-foreground">
          Scan codes and save them per customer.
        </p>
      </header>

      <CustomerSelector
        selectedId={customer?.id ?? null}
        onSelect={setCustomer}
      />

      <ScannerPanel
        scanning={scanning}
        onStart={() => {
          setError(null)
          setScanning(true)
        }}
        onStop={() => setScanning(false)}
        onDetect={handleDetect}
        lastCaptured={lastCaptured}
        errorMessage={error}
        onError={(message) => {
          setError(message)
          setScanning(false)
        }}
      />

      <ResultList
        items={items}
        copied={copied}
        onCopy={handleCopy}
        onExport={handleExport}
        onClear={handleClear}
        onRemove={handleRemove}
        onSave={handleSave}
        saving={saving}
        saved={saved}
        saveDisabled={items.length === 0 || !customer}
        saveHint={saveHint}
      />

      <form onSubmit={handleManualAdd} className="flex gap-2">
        <input
          type="text"
          inputMode="text"
          value={manualValue}
          onChange={(event) => setManualValue(event.target.value)}
          placeholder="Add text manually…"
          aria-label="Add text manually"
          className="h-11 flex-1 rounded-xl border border-input bg-card px-3 text-sm outline-none ring-ring/50 focus-visible:ring-2"
        />
        <Button
          type="submit"
          variant="secondary"
          disabled={!manualValue.trim()}
          className="h-11 gap-1.5"
        >
          <Plus className="size-4" aria-hidden="true" />
          Add
        </Button>
      </form>
    </div>
  )
}
