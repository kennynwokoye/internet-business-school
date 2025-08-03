import { createClientSupabase } from './supabase'

export interface SessionConfig {
  maxIdleTime: number // milliseconds
  maxSessionTime: number // milliseconds
  warningTime: number // milliseconds before timeout
}

export class SessionManager {
  private static instance: SessionManager
  private config: SessionConfig
  private timeoutId: NodeJS.Timeout | null = null
  private warningTimeoutId: NodeJS.Timeout | null = null
  private lastActivity: number = Date.now()
  private sessionStartTime: number = Date.now()
  private callbacks: {
    onWarning?: () => void
    onTimeout?: () => void
    onExtend?: () => void
  } = {}

  private constructor() {
    this.config = {
      maxIdleTime: 30 * 60 * 1000, // 30 minutes of inactivity
      maxSessionTime: 8 * 60 * 60 * 1000, // 8 hours total session time
      warningTime: 5 * 60 * 1000 // 5 minutes warning before timeout
    }
    
    this.setupActivityListeners()
  }

  static getInstance(): SessionManager {
    if (!SessionManager.instance) {
      SessionManager.instance = new SessionManager()
    }
    return SessionManager.instance
  }

  setCallbacks(callbacks: typeof this.callbacks) {
    this.callbacks = callbacks
  }

  startSession() {
    this.sessionStartTime = Date.now()
    this.lastActivity = Date.now()
    this.resetTimeouts()
    
    // Store session start in localStorage for persistence
    if (typeof window !== 'undefined') {
      localStorage.setItem('session_start', this.sessionStartTime.toString())
      localStorage.setItem('last_activity', this.lastActivity.toString())
    }
  }

  updateActivity() {
    this.lastActivity = Date.now()
    
    // Update in localStorage
    if (typeof window !== 'undefined') {
      localStorage.setItem('last_activity', this.lastActivity.toString())
    }
    
    this.resetTimeouts()
  }

  private setupActivityListeners() {
    if (typeof window !== 'undefined') {
      const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click']
      
      events.forEach(event => {
        document.addEventListener(event, () => this.updateActivity(), true)
      })
      
      // Check for session on page visibility change
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden) {
          this.checkSessionValidity()
        }
      })
      
      // Check session on window focus
      window.addEventListener('focus', () => {
        this.checkSessionValidity()
      })
    }
  }

  private resetTimeouts() {
    // Clear existing timeouts
    if (this.timeoutId) clearTimeout(this.timeoutId)
    if (this.warningTimeoutId) clearTimeout(this.warningTimeoutId)

    const now = Date.now()
    const sessionAge = now - this.sessionStartTime
    const idleTime = now - this.lastActivity

    // Check if max session time exceeded
    if (sessionAge >= this.config.maxSessionTime) {
      this.handleTimeout('Max session time exceeded')
      return
    }

    // Set warning timeout
    const timeUntilWarning = this.config.maxIdleTime - this.config.warningTime - idleTime
    if (timeUntilWarning > 0) {
      this.warningTimeoutId = setTimeout(() => {
        this.callbacks.onWarning?.()
      }, timeUntilWarning)
    }

    // Set session timeout
    const timeUntilTimeout = this.config.maxIdleTime - idleTime
    if (timeUntilTimeout > 0) {
      this.timeoutId = setTimeout(() => {
        this.handleTimeout('Session idle timeout')
      }, timeUntilTimeout)
    } else {
      this.handleTimeout('Session already expired')
    }
  }

  private async handleTimeout(reason: string) {
    console.log('Session timeout:', reason)
    
    // Clear session data
    if (typeof window !== 'undefined') {
      localStorage.removeItem('session_start')
      localStorage.removeItem('last_activity')
      sessionStorage.clear()
    }
    
    // Sign out user
    try {
      const supabase = createClientSupabase()
      await supabase.auth.signOut()
    } catch (error) {
      console.error('Error signing out:', error)
    }
    
    this.callbacks.onTimeout?.()
  }

  extendSession(): boolean {
    const now = Date.now()
    const sessionAge = now - this.sessionStartTime
    
    // Don't allow extension if max session time would be exceeded
    if (sessionAge >= this.config.maxSessionTime - this.config.maxIdleTime) {
      return false
    }
    
    this.updateActivity()
    this.callbacks.onExtend?.()
    return true
  }

  private checkSessionValidity() {
    if (typeof window === 'undefined') return

    const storedSessionStart = localStorage.getItem('session_start')
    const storedLastActivity = localStorage.getItem('last_activity')
    
    if (!storedSessionStart || !storedLastActivity) {
      this.handleTimeout('No stored session data')
      return
    }
    
    const sessionStart = parseInt(storedSessionStart)
    const lastActivity = parseInt(storedLastActivity)
    const now = Date.now()
    
    const sessionAge = now - sessionStart
    const idleTime = now - lastActivity
    
    // Check if session has expired
    if (sessionAge >= this.config.maxSessionTime || idleTime >= this.config.maxIdleTime) {
      this.handleTimeout('Session expired on check')
      return
    }
    
    // Update internal state
    this.sessionStartTime = sessionStart
    this.lastActivity = lastActivity
    this.resetTimeouts()
  }

  getSessionInfo() {
    const now = Date.now()
    return {
      sessionAge: now - this.sessionStartTime,
      idleTime: now - this.lastActivity,
      timeUntilWarning: Math.max(0, this.config.maxIdleTime - this.config.warningTime - (now - this.lastActivity)),
      timeUntilTimeout: Math.max(0, this.config.maxIdleTime - (now - this.lastActivity)),
      timeUntilMaxSession: Math.max(0, this.config.maxSessionTime - (now - this.sessionStartTime))
    }
  }

  destroy() {
    if (this.timeoutId) clearTimeout(this.timeoutId)
    if (this.warningTimeoutId) clearTimeout(this.warningTimeoutId)
    
    if (typeof window !== 'undefined') {
      const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click']
      events.forEach(event => {
        document.removeEventListener(event, () => this.updateActivity(), true)
      })
    }
  }
}

// React hook for session management
export function useSessionManager() {
  const sessionManager = SessionManager.getInstance()
  
  return {
    startSession: () => sessionManager.startSession(),
    extendSession: () => sessionManager.extendSession(),
    getSessionInfo: () => sessionManager.getSessionInfo(),
    updateActivity: () => sessionManager.updateActivity()
  }
}