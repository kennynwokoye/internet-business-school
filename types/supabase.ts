export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      affiliates: {
        Row: {
          id: string
          user_id: string
          application_status: 'pending' | 'approved' | 'rejected'
          application_date: string
          approval_date: string | null
          bank_name: string | null
          account_number: string | null
          account_name: string | null
          total_earnings: number
          pending_payouts: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          application_status?: 'pending' | 'approved' | 'rejected'
          application_date?: string
          approval_date?: string | null
          bank_name?: string | null
          account_number?: string | null
          account_name?: string | null
          total_earnings?: number
          pending_payouts?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          application_status?: 'pending' | 'approved' | 'rejected'
          application_date?: string
          approval_date?: string | null
          bank_name?: string | null
          account_number?: string | null
          account_name?: string | null
          total_earnings?: number
          pending_payouts?: number
          created_at?: string
          updated_at?: string
        }
      }
      users: {
        Row: {
          id: string
          email: string
          first_name: string
          last_name: string
          avatar_url: string | null
          bio: string | null
          role: 'member' | 'affiliate' | 'admin' | 'superadmin'
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          first_name: string
          last_name: string
          avatar_url?: string | null
          bio?: string | null
          role?: 'member' | 'affiliate' | 'admin' | 'superadmin'
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          first_name?: string
          last_name?: string
          avatar_url?: string | null
          bio?: string | null
          role?: 'member' | 'affiliate' | 'admin' | 'superadmin'
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      courses: {
        Row: {
          id: string
          title: string
          slug: string
          description: string
          thumbnail_url: string | null
          price: number
          currency: string
          status: 'draft' | 'published' | 'archived'
          level: string
          category: string
          tags: string[]
          instructor_id: string
          student_count: number
          affiliate_commission_percentage: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          slug: string
          description: string
          thumbnail_url?: string | null
          price?: number
          currency?: string
          status?: 'draft' | 'published' | 'archived'
          level: string
          category: string
          tags?: string[]
          instructor_id: string
          student_count?: number
          affiliate_commission_percentage?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          slug?: string
          description?: string
          thumbnail_url?: string | null
          price?: number
          currency?: string
          status?: 'draft' | 'published' | 'archived'
          level?: string
          category?: string
          tags?: string[]
          instructor_id?: string
          student_count?: number
          affiliate_commission_percentage?: number
          created_at?: string
          updated_at?: string
        }
      }
      enrollments: {
        Row: {
          id: string
          user_id: string
          course_id: string
          status: 'active' | 'completed' | 'cancelled'
          progress_percentage: number
          enrolled_at: string
          completed_at: string | null
          affiliate_id: string | null
        }
        Insert: {
          id?: string
          user_id: string
          course_id: string
          status?: 'active' | 'completed' | 'cancelled'
          progress_percentage?: number
          enrolled_at?: string
          completed_at?: string | null
          affiliate_id?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          course_id?: string
          status?: 'active' | 'completed' | 'cancelled'
          progress_percentage?: number
          enrolled_at?: string
          completed_at?: string | null
          affiliate_id?: string | null
        }
      }
      orders: {
        Row: {
          id: string
          user_id: string
          subtotal: number
          total: number
          currency: string
          payment_status: 'pending' | 'completed' | 'failed' | 'refunded'
          payment_reference: string | null
          affiliate_id: string | null
          discount_code: string | null
          discount_amount: number
          created_at: string
          completed_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          subtotal: number
          total: number
          currency?: string
          payment_status?: 'pending' | 'completed' | 'failed' | 'refunded'
          payment_reference?: string | null
          affiliate_id?: string | null
          discount_code?: string | null
          discount_amount?: number
          created_at?: string
          completed_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          subtotal?: number
          total?: number
          currency?: string
          payment_status?: 'pending' | 'completed' | 'failed' | 'refunded'
          payment_reference?: string | null
          affiliate_id?: string | null
          discount_code?: string | null
          discount_amount?: number
          created_at?: string
          completed_at?: string | null
        }
      }
      order_items: {
        Row: {
          id: string
          order_id: string
          course_id: string
          price: number
          item_type: string
          created_at: string
        }
        Insert: {
          id?: string
          order_id: string
          course_id: string
          price: number
          item_type?: string
          created_at?: string
        }
        Update: {
          id?: string
          order_id?: string
          course_id?: string
          price?: number
          item_type?: string
          created_at?: string
        }
      }
      affiliate_links: {
        Row: {
          id: string
          affiliate_id: string
          course_id: string | null
          tracking_code: string
          clicks: number
          conversions: number
          earnings: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          affiliate_id: string
          course_id?: string | null
          tracking_code: string
          clicks?: number
          conversions?: number
          earnings?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          affiliate_id?: string
          course_id?: string | null
          tracking_code?: string
          clicks?: number
          conversions?: number
          earnings?: number
          created_at?: string
          updated_at?: string
        }
      }
      commissions: {
        Row: {
          id: string
          affiliate_id: string
          order_id: string
          course_id: string
          amount: number
          percentage: number
          status: 'pending' | 'approved' | 'paid'
          created_at: string
          paid_at: string | null
        }
        Insert: {
          id?: string
          affiliate_id: string
          order_id: string
          course_id: string
          amount: number
          percentage: number
          status?: 'pending' | 'approved' | 'paid'
          created_at?: string
          paid_at?: string | null
        }
        Update: {
          id?: string
          affiliate_id?: string
          order_id?: string
          course_id?: string
          amount?: number
          percentage?: number
          status?: 'pending' | 'approved' | 'paid'
          created_at?: string
          paid_at?: string | null
        }
      }
      notifications: {
        Row: {
          id: string
          user_id: string
          title: string
          message: string
          read: boolean
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          message: string
          read?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          message?: string
          read?: boolean
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      calculate_enrollment_progress: {
        Args: {
          enrollment_uuid: string
        }
        Returns: number
      }
    }
    Enums: {
      user_role: 'member' | 'affiliate' | 'admin' | 'superadmin'
      course_status: 'draft' | 'published' | 'archived'
      enrollment_status: 'active' | 'completed' | 'cancelled'
      payment_status: 'pending' | 'completed' | 'failed' | 'refunded'
      application_status: 'pending' | 'approved' | 'rejected'
      commission_status: 'pending' | 'approved' | 'paid'
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}