/**
 * Client-side affiliate tracking utilities
 * Handles automatic click tracking and conversion processing
 */

// Track affiliate click when user lands on a page with ?ref= parameter
export function initializeAffiliateTracking() {
  if (typeof window === 'undefined') return

  const urlParams = new URLSearchParams(window.location.search)
  const trackingCode = urlParams.get('ref')
  
  if (trackingCode) {
    // Track the click
    fetch('/api/affiliate/track-click', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ trackingCode })
    }).catch(error => {
      console.warn('Failed to track affiliate click:', error)
    })
  }
}

// Process affiliate conversion after successful purchase
export async function processAffiliateConversion(
  orderId: string,
  userId: string, 
  courseId: string,
  orderTotal: number
) {
  try {
    const response = await fetch('/api/affiliate/process-conversion', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        orderId,
        userId,
        courseId,
        orderTotal
      })
    })

    const result = await response.json()
    
    if (result.success) {
      console.log('Affiliate conversion processed successfully')
    }
  } catch (error) {
    console.error('Failed to process affiliate conversion:', error)
  }
}

// Get current affiliate tracking code from cookie
export function getCurrentAffiliateRef(): string | null {
  if (typeof window === 'undefined') return null
  
  const cookies = document.cookie.split(';')
  for (let cookie of cookies) {
    const [name, value] = cookie.trim().split('=')
    if (name === 'aff_ref') {
      return value
    }
  }
  return null
}

// Check if user came from affiliate link
export function hasAffiliateAttribution(): boolean {
  return getCurrentAffiliateRef() !== null
}