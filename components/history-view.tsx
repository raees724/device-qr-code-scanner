'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, CalendarDays, Search, Inbox, X } from 'lucide-react'
import useSWR from 'swr'
import { Button, buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { ThemeToggle } from '@/components/theme-toggle'
import { HistoryEntry } from '@/components/history-entry'
import { ConfirmDialog } from '@/components/confirm-dialog'
import {
  deleteScanList,
  fetchCustomers,
  fetchScanLists,
  type Customer,
  type ScanList,
} from '@/lib/scans'

export function HistoryView() {
  const [customerId, setCustomerId] = useState('')
  const [date, setDate] = useState('')
  const [search, setSearch] = useState('')

  const [pendingDelete, setPendingDelete] = useState<ScanList | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const { data: customers } = useSWR<Customer[]>('customers', fetchCustomers)

  const {
    data: lists,
    isLoading,
    mutate,
  } = useSWR<ScanList[]>(
    ['scan-lists', customerId, date],
    () => fetchScanLists({ customerId: customerId || undefined, date: date || undefined }),
  )

  const filtered = useMemo(() => {
    if (!lists) return []
    const term = search.trim().toLowerCase()
    if (!term) return lists
    return lists.filter((l) =>
      (l.customer_name ?? '').toLowerCase().includes(term),
    )
  }, [lists, search])

  const hasFilters = Boolean(customerId || date || search)

  async function handleConfirmDelete() {
    if (!pendingDelete) return
    setDeleting(true)
    setError(null)
    try {
      await deleteScanList(pendingDelete.id)
      await mutate()
      setPendingDelete(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete entry')
    } finally {
      setDeleting(false)
    }
  }

  function clearFilters() {
    setCustomerId('')
    setDate('')
    setSearch('')
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-5 px-4 pb-10 pt-6 sm:pt-10">
      <header className="flex items-center gap-3">
        <Link
          href="/"
          aria-label="Back to scanner"
          className={cn(
            buttonVariants({ variant: 'ghost', size: 'icon' }),
            'size-9 rounded-full border border-border bg-card',
          )}
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
        </Link>
        <div className="min-w-0 flex-1">
          <h1 className="text-xl font-semibold leading-tight tracking-tight">
            History
          </h1>
          <p className="text-sm text-muted-foreground">
            Saved scan lists per customer.
          </p>
        </div>
        <ThemeToggle />
      </header>

      <section
        aria-label="Filters"
        className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4"
      >
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search customer…"
            aria-label="Search customer"
            className="h-11 w-full rounded-xl border border-input bg-background pl-9 pr-3 text-sm outline-none ring-ring/50 focus-visible:ring-2"
          />
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="flex flex-1 flex-col gap-1.5">
            <label
              htmlFor="filter-customer"
              className="text-xs text-muted-foreground"
            >
              Customer
            </label>
            <select
              id="filter-customer"
              value={customerId}
              onChange={(event) => setCustomerId(event.target.value)}
              className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none ring-ring/50 focus-visible:ring-2"
            >
              <option value="">All customers</option>
              {customers?.map((customer) => (
                <option key={customer.id} value={customer.id}>
                  {customer.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-1 flex-col gap-1.5">
            <label
              htmlFor="filter-date"
              className="flex items-center gap-1 text-xs text-muted-foreground"
            >
              <CalendarDays className="size-3.5" aria-hidden="true" />
              Date
            </label>
            <input
              id="filter-date"
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none ring-ring/50 focus-visible:ring-2"
            />
          </div>
        </div>

        {hasFilters ? (
          <Button
            type="button"
            variant="ghost"
            onClick={clearFilters}
            className="gap-2 self-start text-muted-foreground"
          >
            <X className="size-4" aria-hidden="true" />
            Clear filters
          </Button>
        ) : null}
      </section>

      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}

      {isLoading ? (
        <p className="py-10 text-center text-sm text-muted-foreground">
          Loading history…
        </p>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border py-12 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <Inbox className="size-6" aria-hidden="true" />
          </div>
          <div>
            <p className="font-medium">No saved lists</p>
            <p className="text-sm text-muted-foreground">
              {hasFilters
                ? 'Try adjusting your filters.'
                : 'Scan and save a list to see it here.'}
            </p>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map((entry) => (
            <HistoryEntry
              key={entry.id}
              entry={entry}
              onDelete={setPendingDelete}
            />
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete this list?"
        description={
          pendingDelete
            ? `This permanently removes ${pendingDelete.item_count} item${
                pendingDelete.item_count === 1 ? '' : 's'
              } for ${pendingDelete.customer_name ?? 'this customer'}. This cannot be undone.`
            : ''
        }
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  )
}
