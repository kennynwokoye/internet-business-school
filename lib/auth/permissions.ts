import { UserRole, USER_ROLES, User } from './types'

/**
 * Check if a user has a specific permission
 */
export function hasPermission(user: User | null, permission: string): boolean {
  if (!user) return false
  
  const userRole = user.role
  const roleConfig = USER_ROLES[userRole]
  
  if (!roleConfig) return false
  
  // Check direct permissions
  if (roleConfig.permissions.includes(permission)) {
    return true
  }
  
  // Check inherited permissions
  if (roleConfig.inherits) {
    for (const inheritedRole of roleConfig.inherits) {
      const inheritedConfig = USER_ROLES[inheritedRole]
      if (inheritedConfig && inheritedConfig.permissions.includes(permission)) {
        return true
      }
    }
  }
  
  return false
}

/**
 * Check if a user has any of the specified permissions
 */
export function hasAnyPermission(user: User | null, permissions: string[]): boolean {
  return permissions.some(permission => hasPermission(user, permission))
}

/**
 * Check if a user has all of the specified permissions
 */
export function hasAllPermissions(user: User | null, permissions: string[]): boolean {
  return permissions.every(permission => hasPermission(user, permission))
}

/**
 * Check if a user has a role at or above the specified level
 */
export function hasRoleLevel(user: User | null, requiredLevel: number): boolean {
  if (!user) return false
  
  const userRole = user.role
  const roleConfig = USER_ROLES[userRole]
  
  return roleConfig ? roleConfig.level >= requiredLevel : false
}

/**
 * Check if a user can access a specific dashboard
 */
export function canAccessDashboard(user: User | null, dashboardType: 'member' | 'affiliate' | 'admin' | 'superadmin'): boolean {
  if (!user) return false
  
  switch (dashboardType) {
    case 'member':
      return hasPermission(user, 'view_own_profile')
    case 'affiliate':
      return hasPermission(user, 'view_affiliate_dashboard')
    case 'admin':
      return hasPermission(user, 'access_admin_panel')
    case 'superadmin':
      return hasPermission(user, 'manage_system')
    default:
      return false
  }
}

/**
 * Get all permissions for a user (including inherited)
 */
export function getAllPermissions(user: User | null): string[] {
  if (!user) return []
  
  const userRole = user.role
  const roleConfig = USER_ROLES[userRole]
  
  if (!roleConfig) return []
  
  let allPermissions = [...roleConfig.permissions]
  
  // Add inherited permissions
  if (roleConfig.inherits) {
    for (const inheritedRole of roleConfig.inherits) {
      const inheritedConfig = USER_ROLES[inheritedRole]
      if (inheritedConfig) {
        allPermissions = [...allPermissions, ...inheritedConfig.permissions]
      }
    }
  }
  
  // Remove duplicates
  return Array.from(new Set(allPermissions))
}

/**
 * Check if user can manage another user
 */
export function canManageUser(currentUser: User | null, targetUser: User): boolean {
  if (!currentUser) return false
  
  // Users can always manage themselves (limited actions)
  if (currentUser.id === targetUser.id) return true
  
  // Check if current user has user management permissions
  if (!hasPermission(currentUser, 'manage_users')) return false
  
  // Role hierarchy check - can only manage users with lower or equal role level
  const currentUserLevel = USER_ROLES[currentUser.role]?.level || 0
  const targetUserLevel = USER_ROLES[targetUser.role]?.level || 0
  
  return currentUserLevel >= targetUserLevel
}

/**
 * Get the highest dashboard the user can access
 */
export function getHighestDashboard(user: User | null): 'member' | 'affiliate' | 'admin' | 'superadmin' | null {
  if (!user) return null
  
  if (canAccessDashboard(user, 'superadmin')) return 'superadmin'
  if (canAccessDashboard(user, 'admin')) return 'admin'
  if (canAccessDashboard(user, 'affiliate')) return 'affiliate'
  if (canAccessDashboard(user, 'member')) return 'member'
  
  return null
}

/**
 * Permission constants for easy reference
 */
export const PERMISSIONS = {
  // Member permissions
  VIEW_OWN_PROFILE: 'view_own_profile',
  EDIT_OWN_PROFILE: 'edit_own_profile',
  ENROLL_COURSES: 'enroll_courses',
  VIEW_OWN_PROGRESS: 'view_own_progress',
  DOWNLOAD_CERTIFICATES: 'download_certificates',
  
  // Affiliate permissions
  VIEW_AFFILIATE_DASHBOARD: 'view_affiliate_dashboard',
  GENERATE_AFFILIATE_LINKS: 'generate_affiliate_links',
  VIEW_AFFILIATE_STATS: 'view_affiliate_stats',
  REQUEST_PAYOUTS: 'request_payouts',
  ACCESS_MARKETING_MATERIALS: 'access_marketing_materials',
  
  // Admin permissions
  MANAGE_USERS: 'manage_users',
  MANAGE_COURSES: 'manage_courses',
  MANAGE_AFFILIATES: 'manage_affiliates',
  VIEW_ANALYTICS: 'view_analytics',
  MANAGE_CONTENT: 'manage_content',
  ACCESS_ADMIN_PANEL: 'access_admin_panel',
  
  // Superadmin permissions
  MANAGE_SYSTEM: 'manage_system',
  MANAGE_INTEGRATIONS: 'manage_integrations',
  VIEW_SYSTEM_LOGS: 'view_system_logs',
  MANAGE_ROLES: 'manage_roles',
  ACCESS_ALL_DATA: 'access_all_data',
  SYSTEM_CONFIGURATION: 'system_configuration'
} as const

/**
 * Role-based redirect helper
 */
export function getDashboardRedirect(user: User | null): string {
  if (!user) return '/auth/login'
  
  const highestDashboard = getHighestDashboard(user)
  
  switch (highestDashboard) {
    case 'superadmin':
      return '/superadmin/dashboard'
    case 'admin':
      return '/admin/dashboard'
    case 'affiliate':
      return '/affiliate/dashboard'
    case 'member':
      return '/member/dashboard'
    default:
      return '/auth/login'
  }
}