import { supabase } from '@/lib/supabase'

export type Customer = {
  id: string
  user_id: string
  name: string
  created_at: string
}

export type ScanList = {
  id: string
  user_id: string
  customer_id: string
  items: string[]
  item_count: number
  created_at: string
  // Joined customer name (present on history reads).
  customer_name?: string
}

async function requireUserId(): Promise<string> {
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error('You must be signed in.')
  return user.id
}

/* ----------------------------- Customers ----------------------------- */

export async function fetchCustomers(): Promise<Customer[]> {
  const userId = await requireUserId()

  const { data, error } = await supabase
    .from('customers')
    .select('*')
    .eq('user_id', userId)
    .order('name', { ascending: true })

  if (error) throw new Error(error.message)
  return data ?? []
}

export async function addCustomer(name: string): Promise<Customer> {
  const trimmed = name.trim()
  if (!trimmed) throw new Error('Customer name is required')

  const userId = await requireUserId()

  // Reuse an existing customer of THIS user with the same (case-insensitive)
  // name. RLS already limits rows to the current user, but we also filter
  // explicitly for clarity.
  const { data: existing } = await supabase
    .from('customers')
    .select('*')
    .eq('user_id', userId)
    .ilike('name', trimmed)
    .limit(1)
    .maybeSingle()

  if (existing) return existing as Customer

  const { data, error } = await supabase
    .from('customers')
    .insert({ name: trimmed, user_id: userId })
    .select('*')
    .single()

  if (error) throw new Error(error.message)
  return data as Customer
}

/* ----------------------------- Scan lists ----------------------------- */

export async function saveScanList(
  customerId: string,
  items: string[],
): Promise<ScanList> {
  if (!customerId) throw new Error('Select a customer first')
  if (items.length === 0) throw new Error('Nothing to save')

  const userId = await requireUserId()

  const { data, error } = await supabase
    .from('scan_lists')
    .insert({
      customer_id: customerId,
      user_id: userId,
      items,
      item_count: items.length,
    })
    .select('*')
    .single()

  if (error) throw new Error(error.message)
  return data as ScanList
}

export type HistoryFilters = {
  customerId?: string
  date?: string // YYYY-MM-DD
}

export async function fetchScanLists(
  filters: HistoryFilters = {},
): Promise<ScanList[]> {
  const userId = await requireUserId()

  let query = supabase
    .from('scan_lists')
    .select('*, customers(name)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (filters.customerId) {
    query = query.eq('customer_id', filters.customerId)
  }

  if (filters.date) {
    const start = new Date(`${filters.date}T00:00:00`)
    const end = new Date(`${filters.date}T00:00:00`)
    end.setDate(end.getDate() + 1)
    query = query
      .gte('created_at', start.toISOString())
      .lt('created_at', end.toISOString())
  }

  const { data, error } = await query
  if (error) throw new Error(error.message)

  return (data ?? []).map((row: Record<string, unknown>) => {
    const customer = row.customers as { name?: string } | null
    return {
      id: row.id as string,
      user_id: row.user_id as string,
      customer_id: row.customer_id as string,
      items: (row.items as string[]) ?? [],
      item_count: (row.item_count as number) ?? 0,
      created_at: row.created_at as string,
      customer_name: customer?.name,
    }
  })
}

export async function deleteScanList(id: string): Promise<void> {
  const userId = await requireUserId()

  const { error } = await supabase
    .from('scan_lists')
    .delete()
    .eq('id', id)
    .eq('user_id', userId)

  if (error) throw new Error(error.message)
}
