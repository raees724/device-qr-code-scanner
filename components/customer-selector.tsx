'use client'

import { useState } from 'react'
import useSWR from 'swr'
import { Plus, UserPlus, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { addCustomer, fetchCustomers, type Customer } from '@/lib/scans'

type CustomerSelectorProps = {
  selectedId: string | null
  onSelect: (customer: Customer | null) => void
}

export function CustomerSelector({
  selectedId,
  onSelect,
}: CustomerSelectorProps) {
  const {
    data: customers,
    isLoading,
    mutate,
  } = useSWR<Customer[]>('customers', fetchCustomers)

  const [name, setName] = useState('')
  const [adding, setAdding] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleAdd(event: React.FormEvent) {
    event.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return

    setAdding(true)
    setError(null)
    try {
      const created = await addCustomer(trimmed)
      await mutate()
      onSelect(created)
      setName('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add customer')
    } finally {
      setAdding(false)
    }
  }

  return (
    <section
      aria-label="Customer"
      className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4"
    >
      <div className="flex items-center gap-2">
        <Users className="size-5 text-primary" aria-hidden="true" />
        <h2 className="font-semibold">Customer</h2>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="customer-select" className="text-xs text-muted-foreground">
          Select a customer for this list
        </label>
        <select
          id="customer-select"
          value={selectedId ?? ''}
          onChange={(event) => {
            const found =
              customers?.find((c) => c.id === event.target.value) ?? null
            onSelect(found)
          }}
          disabled={isLoading}
          className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none ring-ring/50 focus-visible:ring-2 disabled:opacity-60"
        >
          <option value="">
            {isLoading ? 'Loading customers…' : 'Choose a customer…'}
          </option>
          {customers?.map((customer) => (
            <option key={customer.id} value={customer.id}>
              {customer.name}
            </option>
          ))}
        </select>
      </div>

      <form onSubmit={handleAdd} className="flex flex-col gap-2">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <UserPlus
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Add new customer name…"
              aria-label="New customer name"
              className="h-11 w-full rounded-xl border border-input bg-background pl-9 pr-3 text-sm outline-none ring-ring/50 focus-visible:ring-2"
            />
          </div>
          <Button
            type="submit"
            variant="secondary"
            disabled={!name.trim() || adding}
            className="h-11 gap-1.5"
          >
            <Plus className="size-4" aria-hidden="true" />
            {adding ? 'Adding…' : 'Add'}
          </Button>
        </div>
        {error ? (
          <p role="alert" className="text-xs text-destructive">
            {error}
          </p>
        ) : null}
      </form>
    </section>
  )
}
