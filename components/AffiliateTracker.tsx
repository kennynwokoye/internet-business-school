'use client'

import { useEffect } from 'react'
import { initializeAffiliateTracking } from '@/lib/affiliate-client-tracking'

/**
 * Component to handle automatic affiliate tracking
 * Include this in your layout to track affiliate clicks site-wide
 */
export default function AffiliateTracker() {
  useEffect(() => {
    initializeAffiliateTracking()
  }, [])

  return null // This component doesn't render anything
}