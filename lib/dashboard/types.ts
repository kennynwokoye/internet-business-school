export interface DashboardStats {
  totalRevenue: number
  totalUsers: number
  totalCourses: number
  conversionRate: number
  monthlyRevenue: number
  monthlyUsers: number
  pendingPayouts: number
  affiliatesCount: number
}

export interface MemberStats {
  coursesEnrolled: number
  coursesCompleted: number
  certificatesEarned: number
  hoursWatched: number
  currentStreak: number
  totalProgress: number
  lastActivity: string
  nextMilestone: string
}

export interface CourseProgress {
  courseId: string
  title: string
  description: string
  thumbnail: string
  enrolledAt: string
  lastAccessed: string
  progressPercentage: number
  lessonsCompleted: number
  totalLessons: number
  estimatedTimeLeft: number
  certificate?: {
    id: string
    issuedAt: string
    downloadUrl: string
  }
}

export interface Certificate {
  id: string
  courseId: string
  courseTitle: string
  issuedAt: string
  downloadUrl: string
  verificationCode: string
  grade?: number
}

export interface ActivityItem {
  id: string
  type: 'course_enrollment' | 'lesson_completion' | 'certificate_earned' | 'affiliate_sale' | 'payout_received' | 'course_created' | 'user_registered'
  title: string
  description: string
  timestamp: string
  metadata?: Record<string, any>
  userId?: string
  userName?: string
}

export interface AdminUserData {
  id: string
  email: string
  name: string
  role: 'member' | 'affiliate' | 'admin' | 'superadmin'
  createdAt: string
  lastActive: string
  status: 'active' | 'inactive' | 'suspended'
  coursesEnrolled: number
  totalSpent: number
  isAffiliate: boolean
  affiliateEarnings?: number
}

export interface AdminCourseData {
  id: string
  title: string
  description: string
  instructor: string
  price: number
  category: string
  status: 'draft' | 'published' | 'archived'
  createdAt: string
  updatedAt: string
  enrollments: number
  revenue: number
  rating: number
  reviews: number
}

export interface SystemMetrics {
  serverUptime: number
  memoryUsage: number
  cpuUsage: number
  activeConnections: number
  errorRate: number
  responseTime: number
  databaseConnections: number
  storageUsed: number
  bandwidthUsed: number
}

export interface IntegrationStatus {
  paystack: {
    status: 'connected' | 'disconnected' | 'error'
    lastSync: string
    totalTransactions: number
  }
  supabase: {
    status: 'connected' | 'disconnected' | 'error'
    lastBackup: string
    storageUsed: number
  }
  email: {
    status: 'connected' | 'disconnected' | 'error'
    provider: string
    lastSent: string
  }
}

export interface NotificationData {
  id: string
  type: 'info' | 'success' | 'warning' | 'error'
  title: string
  message: string
  timestamp: string
  read: boolean
  actionUrl?: string
  metadata?: Record<string, any>
}

export type UserRole = 'member' | 'affiliate' | 'admin' | 'superadmin'

export interface RolePermissions {
  canViewDashboard: boolean
  canManageUsers: boolean
  canManageCourses: boolean
  canManageAffiliates: boolean
  canViewAnalytics: boolean
  canManageSystem: boolean
  canAccessAPI: boolean
  canManageIntegrations: boolean
}

export const ROLE_PERMISSIONS: Record<UserRole, RolePermissions> = {
  member: {
    canViewDashboard: true,
    canManageUsers: false,
    canManageCourses: false,
    canManageAffiliates: false,
    canViewAnalytics: false,
    canManageSystem: false,
    canAccessAPI: false,
    canManageIntegrations: false,
  },
  affiliate: {
    canViewDashboard: true,
    canManageUsers: false,
    canManageCourses: false,
    canManageAffiliates: false,
    canViewAnalytics: true, // Limited to own affiliate analytics
    canManageSystem: false,
    canAccessAPI: false,
    canManageIntegrations: false,
  },
  admin: {
    canViewDashboard: true,
    canManageUsers: true,
    canManageCourses: true,
    canManageAffiliates: true,
    canViewAnalytics: true,
    canManageSystem: false,
    canAccessAPI: true,
    canManageIntegrations: false,
  },
  superadmin: {
    canViewDashboard: true,
    canManageUsers: true,
    canManageCourses: true,
    canManageAffiliates: true,
    canViewAnalytics: true,
    canManageSystem: true,
    canAccessAPI: true,
    canManageIntegrations: true,
  },
}