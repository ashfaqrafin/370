import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number | string): string {
  return `৳${Number(amount).toFixed(2)}`
}

export function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString('en-BD', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    PENDING: 'bg-yellow-100 text-yellow-800',
    ASSIGNED: 'bg-blue-100 text-blue-800',
    HUB_SORTING: 'bg-purple-100 text-purple-800',
    OUT_FOR_DELIVERY: 'bg-orange-100 text-orange-800',
    DELIVERED: 'bg-green-100 text-green-800',
    CANCELLED: 'bg-red-100 text-red-800',
    HELD: 'bg-yellow-100 text-yellow-800',
    RELEASED: 'bg-green-100 text-green-800',
  }
  return colors[status] ?? 'bg-gray-100 text-gray-800'
}

export function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    PENDING: 'Pending',
    ASSIGNED: 'Assigned',
    HUB_SORTING: 'Hub Sorting',
    OUT_FOR_DELIVERY: 'Out for Delivery',
    DELIVERED: 'Delivered',
    CANCELLED: 'Cancelled',
    HELD: 'Held',
    RELEASED: 'Released',
  }
  return labels[status] ?? status
}

export function calculateDynamicPrice(
  weightKG: number,
  distanceKM: number,
  urgencyFactor: number,
  multiplier: number = 1
): number {
  const baseRate = 50
  const weightRate = weightKG * 30
  const distanceRate = distanceKM * 5
  return Math.round((baseRate + weightRate + distanceRate) * urgencyFactor * multiplier)
}
