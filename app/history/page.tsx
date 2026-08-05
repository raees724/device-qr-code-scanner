import type { Metadata } from 'next'
import { HistoryView } from '@/components/history-view'

export const metadata: Metadata = {
  title: 'History · QR List Builder',
  description: 'Saved QR scan lists organized by customer and date.',
}

export default function HistoryPage() {
  return (
    <main className="min-h-dvh bg-background text-foreground">
      <HistoryView />
    </main>
  )
}
