import type { Metadata } from 'next'
import { CouponsScreen } from '@/components/coupons/coupons-screen'

export const metadata: Metadata = { title: 'My coupons' }

export default function Page() {
  return <CouponsScreen />
}
