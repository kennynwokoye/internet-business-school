export interface User {
  id: string
  email: string
  name: string
  role: 'member' | 'affiliate' | 'admin' | 'superadmin'
  created_at: string
  last_active?: string
  profile?: UserProfile
}

export interface UserProfile {
  id: string
  user_id: string
  first_name?: string
  last_name?: string
  avatar_url?: string
  phone?: string
  bio?: string
  country?: string
  timezone?: string
  preferences?: UserPreferences
  created_at: string
  updated_at: string
}

export interface UserPreferences {
  notifications: {
    email: boolean
    push: boolean
    marketing: boolean
  }
  privacy: {
    profileVisible: boolean
    activityVisible: boolean
  }
  accessibility: {
    highContrast: boolean
    fontSize: 'small' | 'medium' | 'large'
    reducedMotion: boolean
  }
}

export interface AuthSession {
  user: User
  access_token: string
  refresh_token: string
  expires_at: number
}

export interface AuthError {
  message: string
  status?: number
  code?: string
}

export type UserRole = 'member' | 'affiliate' | 'admin' | 'superadmin'

export interface RoleHierarchy {
  level: number
  permissions: string[]
  inherits?: UserRole[]
}

export const USER_ROLES: Record<UserRole, RoleHierarchy> = {
  member: {
    level: 1,
    permissions: [
      'view_own_profile',
      'edit_own_profile',
      'enroll_courses',
      'view_own_progress',
      'download_certificates'
    ]
  },
  affiliate: {
    level: 2,
    permissions: [
      'view_affiliate_dashboard',
      'generate_affiliate_links',
      'view_affiliate_stats',
      'request_payouts',
      'access_marketing_materials'
    ],
    inherits: ['member']
  },
  admin: {
    level: 3,
    permissions: [
      'manage_users',
      'manage_courses',
      'manage_affiliates',
      'view_analytics',
      'manage_content',
      'access_admin_panel'
    ],
    inherits: ['member', 'affiliate']
  },
  superadmin: {
    level: 4,
    permissions: [
      'manage_system',
      'manage_integrations',
      'view_system_logs',
      'manage_roles',
      'access_all_data',
      'system_configuration'
    ],
    inherits: ['member', 'affiliate', 'admin']
  }
}