// Secure user data functions with proper data filtering
import { createAuthenticatedSupabase, createAdminSupabase } from './supabase'
import type { Database } from '../types/supabase'

type User = Database['public']['Tables']['users']['Row']

// Safe user data for public consumption (no sensitive fields)
export interface SafeUserData {
  id: string
  email: string
  full_name: string | null
  avatar_url: string | null
  role: 'user' | 'admin' | 'superadmin'
  created_at: string
  updated_at: string
}

// Minimal user data for frontend display
export interface MinimalUserData {
  id: string
  full_name: string | null
  avatar_url: string | null
  role: 'user' | 'admin' | 'superadmin'
}

/**
 * Get current authenticated user with safe data only
 * No sensitive information like verification tokens, etc.
 */
export async function getCurrentUserSafe(): Promise<SafeUserData | null> {
  try {
    const supabase = createAuthenticatedSupabase()
    const { data: { user: authUser }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !authUser) {
      return null
    }
    
    // Get user profile data (respects RLS)
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('id, email, full_name, avatar_url, role, created_at, updated_at')
      .eq('id', authUser.id)
      .single()
    
    if (userError || !userData) {
      return null
    }
    
    return {
      id: userData.id,
      email: userData.email,
      full_name: userData.full_name,
      avatar_url: userData.avatar_url,
      role: userData.role,
      created_at: userData.created_at,
      updated_at: userData.updated_at
    }
  } catch (error) {
    console.error('Error getting current user:', error)
    return null
  }
}

/**
 * Get minimal user data for UI display only
 */
export async function getCurrentUserMinimal(): Promise<MinimalUserData | null> {
  try {
    const supabase = createAuthenticatedSupabase()
    const { data: { user: authUser }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !authUser) {
      return null
    }
    
    // Get minimal user data (respects RLS)
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('id, full_name, avatar_url, role')
      .eq('id', authUser.id)
      .single()
    
    if (userError || !userData) {
      return null
    }
    
    return {
      id: userData.id,
      full_name: userData.full_name,
      avatar_url: userData.avatar_url,
      role: userData.role
    }
  } catch (error) {
    console.error('Error getting minimal user data:', error)
    return null
  }
}

/**
 * Check if current user has admin privileges
 */
export async function isCurrentUserAdmin(): Promise<boolean> {
  try {
    const userData = await getCurrentUserMinimal()
    return userData?.role === 'admin' || userData?.role === 'superadmin'
  } catch (error) {
    console.error('Error checking admin status:', error)
    return false
  }
}

/**
 * Get user by ID with safe data (admin only)
 */
export async function getUserByIdSafe(userId: string): Promise<SafeUserData | null> {
  try {
    // Verify admin access first
    const isAdmin = await isCurrentUserAdmin()
    if (!isAdmin) {
      throw new Error('Admin access required')
    }
    
    const supabase = createAdminSupabase()
    
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('id, email, full_name, avatar_url, role, created_at, updated_at')
      .eq('id', userId)
      .single()
    
    if (userError || !userData) {
      return null
    }
    
    return {
      id: userData.id,
      email: userData.email,
      full_name: userData.full_name,
      avatar_url: userData.avatar_url,
      role: userData.role,
      created_at: userData.created_at,
      updated_at: userData.updated_at
    }
  } catch (error) {
    console.error('Error getting user by ID:', error)
    return null
  }
}

/**
 * Update user profile data (user can only update their own)
 */
export async function updateUserProfile(
  updates: Partial<Pick<User, 'full_name' | 'avatar_url'>>
): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = createAuthenticatedSupabase()
    const { data: { user: authUser }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !authUser) {
      return { success: false, error: 'Unauthorized' }
    }
    
    // Update user profile (respects RLS - user can only update their own)
    const { error: updateError } = await supabase
      .from('users')
      .update({
        ...updates,
        updated_at: new Date().toISOString()
      })
      .eq('id', authUser.id)
    
    if (updateError) {
      console.error('Error updating user profile:', updateError)
      return { success: false, error: 'Failed to update profile' }
    }
    
    return { success: true }
  } catch (error) {
    console.error('Error in updateUserProfile:', error)
    return { success: false, error: 'Internal server error' }
  }
}

/**
 * Get user's enrollment status for a course
 */
export async function getUserCourseEnrollment(courseId: string): Promise<{
  isEnrolled: boolean
  enrollmentId?: string
  status?: string
  progress?: number
} | null> {
  try {
    const supabase = createAuthenticatedSupabase()
    const { data: { user: authUser }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !authUser) {
      return { isEnrolled: false }
    }
    
    // Get enrollment data (respects RLS)
    const { data: enrollment, error: enrollmentError } = await supabase
      .from('enrollments')
      .select('id, status, progress_percentage')
      .eq('user_id', authUser.id)
      .eq('course_id', courseId)
      .single()
    
    if (enrollmentError || !enrollment) {
      return { isEnrolled: false }
    }
    
    return {
      isEnrolled: true,
      enrollmentId: enrollment.id,
      status: enrollment.status,
      progress: enrollment.progress_percentage || 0
    }
  } catch (error) {
    console.error('Error getting user course enrollment:', error)
    return null
  }
}

/**
 * Check if user can access a specific course lesson
 */
export async function canUserAccessLesson(lessonId: string): Promise<boolean> {
  try {
    const supabase = createAuthenticatedSupabase()
    const { data: { user: authUser }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !authUser) {
      return false
    }
    
    // Check lesson access using RLS policies
    const { data: lesson, error: lessonError } = await supabase
      .from('course_lessons')
      .select('id, is_free')
      .eq('id', lessonId)
      .single()
    
    if (lessonError) {
      return false
    }
    
    // If lesson is free, anyone can access it
    if (lesson?.is_free) {
      return true
    }
    
    // For paid lessons, check enrollment through RLS
    // The RLS policy will handle the enrollment check
    return lesson !== null
  } catch (error) {
    console.error('Error checking lesson access:', error)
    return false
  }
}

export default {
  getCurrentUserSafe,
  getCurrentUserMinimal,
  isCurrentUserAdmin,
  getUserByIdSafe,
  updateUserProfile,
  getUserCourseEnrollment,
  canUserAccessLesson
}