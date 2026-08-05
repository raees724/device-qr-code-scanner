'use client'

import { Check, Copy, Download, ListChecks, Save, Trash2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'

export type ScanItem = {
  id: string
  value: string
}

type ResultListProps = {
  items: ScanItem[]
  copied: boolean
  onCopy: () => void
  onExport: () => void
  onClear: () => void
  onRemove: (id: string) => void
  onSave: () => void
  saving: boolean
  saved: boolean
  saveDisabled: boolean
  saveHint?: string | null
}

export function ResultList({
  items,
  copied,
  onCopy,
  onExport,
  onClear,
  onRemove,
  onSave,
  saving,
  saved,
  saveDisabled,
  saveHint,
}: ResultListProps) {
  const hasItems = items.length > 0

  return (
    <section
      aria-label="Scanned results"
      className="flex flex-col rounded-3xl border border-border bg-card shadow-sm"
    >
      <header className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <ListChecks className="size-5 text-primary" aria-hidden="true" />
          <h2 className="font-semibold">Scanned list</h2>
        </div>
        <span
          className="inline-flex min-w-8 items-center justify-center rounded-full bg-primary px-2.5 py-0.5 text-sm font-semibold text-primary-foreground"
          aria-label={`${items.length} items scanned`}
        >
          {items.length}
        </span>
      </header>

      {hasItems ? (
        <ol className="max-h-[45vh] divide-y divide-border overflow-y-auto">
          {items.map((item, index) => (
            <li
              key={item.id}
              className="flex items-center gap-3 px-4 py-2.5 animate-in fade-in slide-in-from-top-1"
            >
              <span className="w-6 shrink-0 text-right text-xs tabular-nums text-muted-foreground">
                {index + 1}
              </span>
              <span className="flex-1 break-all font-mono text-sm">
                {item.value}
              </span>
              <button
                type="button"
                onClick={() => onRemove(item.id)}
                aria-label={`Remove ${item.value}`}
                className="shrink-0 rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ol>
      ) : (
        <div className="flex flex-col items-center justify-center gap-2 px-6 py-10 text-center">
          <p className="text-sm font-medium">No codes yet</p>
          <p className="max-w-xs text-pretty text-sm text-muted-foreground">
            Scanned text appears here line by line, ready to copy in one tap.
          </p>
        </div>
      )}

      <footer className="flex flex-col gap-2 border-t border-border p-4">
        <Button
          type="button"
          onClick={onSave}
          disabled={saveDisabled || saving}
          size="lg"
          className="w-full gap-2"
        >
          {saved ? (
            <>
              <Check className="size-4" aria-hidden="true" />
              Saved to history
            </>
          ) : (
            <>
              <Save className="size-4" aria-hidden="true" />
              {saving ? 'Saving…' : 'Save list'}
            </>
          )}
        </Button>
        {saveHint ? (
          <p className="text-center text-xs text-muted-foreground">{saveHint}</p>
        ) : null}
        <Button
          type="button"
          variant="outline"
          onClick={onCopy}
          disabled={!hasItems}
          size="lg"
          className="w-full gap-2"
        >
          {copied ? (
            <>
              <Check className="size-4" aria-hidden="true" />
              Copied to clipboard
            </>
          ) : (
            <>
              <Copy className="size-4" aria-hidden="true" />
              Copy list
            </>
          )}
        </Button>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onExport}
            disabled={!hasItems}
            className="flex-1 gap-2"
          >
            <Download className="size-4" aria-hidden="true" />
            Export .txt
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={onClear}
            disabled={!hasItems}
            className="flex-1 gap-2 text-muted-foreground hover:text-destructive"
          >
            <Trash2 className="size-4" aria-hidden="true" />
            Clear all
          </Button>
        </div>
      </footer>
    </section>
  )
}
