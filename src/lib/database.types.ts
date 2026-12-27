// Tipos gerados manualmente a partir do schema em supabase/migrations.
// Quando o projeto Supabase estiver criado, substitua pelo output de:
//   supabase gen types typescript --project-id <id> > src/lib/database.types.ts

export type RecurrenceFrequency = 'daily' | 'weekly' | 'monthly'
export type TaskStatus = 'pending' | 'done'
export type Json = string | number | boolean | null | { [key: string]: Json } | Json[]

export interface Database {
  public: {
    Tables: {
      houses: {
        Row: {
          id: string
          name: string
          invite_code: string
          notification_hour: number
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          invite_code?: string
          notification_hour?: number
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          invite_code?: string
          notification_hour?: number
          created_at?: string
        }
        Relationships: []
      }
      members: {
        Row: {
          id: string
          house_id: string
          user_id: string
          display_name: string
          created_at: string
        }
        Insert: {
          id?: string
          house_id: string
          user_id: string
          display_name: string
          created_at?: string
        }
        Update: {
          id?: string
          house_id?: string
          user_id?: string
          display_name?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'members_house_id_fkey'
            columns: ['house_id']
            referencedRelation: 'houses'
            referencedColumns: ['id']
          },
        ]
      }
      categories: {
        Row: {
          id: string
          house_id: string
          name: string
          color: string
          icon: string | null
          created_at: string
        }
        Insert: {
          id?: string
          house_id: string
          name: string
          color?: string
          icon?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          house_id?: string
          name?: string
          color?: string
          icon?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'categories_house_id_fkey'
            columns: ['house_id']
            referencedRelation: 'houses'
            referencedColumns: ['id']
          },
        ]
      }
      recurrence_rules: {
        Row: {
          id: string
          frequency: RecurrenceFrequency
          interval: number
          days_of_week: number[] | null
          day_of_month: number | null
          created_at: string
        }
        Insert: {
          id?: string
          frequency: RecurrenceFrequency
          interval?: number
          days_of_week?: number[] | null
          day_of_month?: number | null
          created_at?: string
        }
        Update: {
          id?: string
          frequency?: RecurrenceFrequency
          interval?: number
          days_of_week?: number[] | null
          day_of_month?: number | null
          created_at?: string
        }
        Relationships: []
      }
      tasks: {
        Row: {
          id: string
          house_id: string
          category_id: string | null
          assigned_to: string | null
          recurrence_rule_id: string | null
          title: string
          description: string | null
          due_date: string
          status: TaskStatus
          created_at: string
        }
        Insert: {
          id?: string
          house_id: string
          category_id?: string | null
          assigned_to?: string | null
          recurrence_rule_id?: string | null
          title: string
          description?: string | null
          due_date: string
          status?: TaskStatus
          created_at?: string
        }
        Update: {
          id?: string
          house_id?: string
          category_id?: string | null
          assigned_to?: string | null
          recurrence_rule_id?: string | null
          title?: string
          description?: string | null
          due_date?: string
          status?: TaskStatus
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'tasks_house_id_fkey'
            columns: ['house_id']
            referencedRelation: 'houses'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'tasks_category_id_fkey'
            columns: ['category_id']
            referencedRelation: 'categories'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'tasks_assigned_to_fkey'
            columns: ['assigned_to']
            referencedRelation: 'members'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'tasks_recurrence_rule_id_fkey'
            columns: ['recurrence_rule_id']
            referencedRelation: 'recurrence_rules'
            referencedColumns: ['id']
          },
        ]
      }
      task_completions: {
        Row: {
          id: string
          task_id: string
          completed_by: string
          completed_at: string
        }
        Insert: {
          id?: string
          task_id: string
          completed_by: string
          completed_at?: string
        }
        Update: {
          id?: string
          task_id?: string
          completed_by?: string
          completed_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'task_completions_task_id_fkey'
            columns: ['task_id']
            referencedRelation: 'tasks'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'task_completions_completed_by_fkey'
            columns: ['completed_by']
            referencedRelation: 'members'
            referencedColumns: ['id']
          },
        ]
      }
      push_subscriptions: {
        Row: {
          id: string
          member_id: string
          endpoint: string
          p256dh: string
          auth: string
          created_at: string
        }
        Insert: {
          id?: string
          member_id: string
          endpoint: string
          p256dh: string
          auth: string
          created_at?: string
        }
        Update: {
          id?: string
          member_id?: string
          endpoint?: string
          p256dh?: string
          auth?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'push_subscriptions_member_id_fkey'
            columns: ['member_id']
            referencedRelation: 'members'
            referencedColumns: ['id']
          },
        ]
      }
    }
    Views: Record<string, never>
    Functions: {
      create_house: {
        Args: {
          house_name: string
          member_display_name: string
        }
        Returns: Json
      }
      join_house: {
        Args: {
          invite_code: string
          member_display_name: string
        }
        Returns: Json
      }
    }
    Enums: Record<string, never>
  }
}
