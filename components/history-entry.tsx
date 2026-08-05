'use client'

import { useState } from 'react'
import { Check, ChevronDown, Copy, Trash2, User } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { ScanList } from '@/lib/scans'

type HistoryEntryProps = {
  entry: ScanList
  onDelete: (entry: ScanList) => void
}

function formatDateTime(iso: string) {
  const d = new Date(iso)
  return d.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function HistoryEntry({ entry, onDelete }: HistoryEntryProps) {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    const text = entry.items.join('\n')
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const area = document.createElement('textarea')
      area.value = text
      document.body.appendChild(area)
      area.select()
      document.execCommand('copy')
      document.body.removeChild(area)
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2000)
  }

  return (
    <article className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="flex items-center gap-3 p-4">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <User className="size-5" aria-hidden="true" />
        </div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="flex min-w-0 flex-1 items-center gap-2 text-left"
        >
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold leading-tight">
              {entry.customer_name ?? 'Unknown customer'}
            </p>
            <p className="text-xs text-muted-foreground">
              {formatDateTime(entry.created_at)} · {entry.item_count}{' '}
              {entry.item_count === 1 ? 'item' : 'items'}
            </p>
          </div>
          <ChevronDown
            className={`size-5 shrink-0 text-muted-foreground transition-transform ${
              open ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </button>
      </div>

      {open ? (
        <div className="border-t border-border">
          <ol className="max-h-72 divide-y divide-border/60 overflow-y-auto">
            {entry.items.map((item, index) => (
              <li
                key={`${entry.id}-${index}`}
                className="flex items-baseline gap-3 px-4 py-2 text-sm"
              >
                <span className="w-6 shrink-0 text-right font-mono text-xs text-muted-foreground">
                  {index + 1}
                </span>
                <span className="break-all">{item}</span>
              </li>
            ))}
          </ol>

          <div className="flex gap-2 border-t border-border p-3">
            <Button
              type="button"
              variant="outline"
              onClick={handleCopy}
              className="flex-1 gap-2"
            >
              {copied ? (
                <>
                  <Check className="size-4" aria-hidden="true" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="size-4" aria-hidden="true" />
                  Copy text
                </>
              )}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => onDelete(entry)}
              aria-label="Delete this entry"
              className="gap-2 text-destructive hover:text-destructive"
            >
              <Trash2 className="size-4" aria-hidden="true" />
              Delete
            </Button>
          </div>
        </div>
      ) : null}
    </article>
  )
}
