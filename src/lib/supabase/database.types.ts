export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      alumni: {
        Row: {
          batch_id: string | null
          bio: string | null
          created_at: string
          current_position: string | null
          fellow_id: string | null
          full_name: string
          id: string
          is_public: boolean
          linkedin_url: string | null
          organisation: string | null
          photo_url: string | null
          sector: string | null
          state: string | null
          updated_at: string
        }
        Insert: {
          batch_id?: string | null
          bio?: string | null
          created_at?: string
          current_position?: string | null
          fellow_id?: string | null
          full_name: string
          id?: string
          is_public?: boolean
          linkedin_url?: string | null
          organisation?: string | null
          photo_url?: string | null
          sector?: string | null
          state?: string | null
          updated_at?: string
        }
        Update: {
          batch_id?: string | null
          bio?: string | null
          created_at?: string
          current_position?: string | null
          fellow_id?: string | null
          full_name?: string
          id?: string
          is_public?: boolean
          linkedin_url?: string | null
          organisation?: string | null
          photo_url?: string | null
          sector?: string | null
          state?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "alumni_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "alumni_fellow_id_fkey"
            columns: ["fellow_id"]
            isOneToOne: true
            referencedRelation: "fellow_attendance_summary"
            referencedColumns: ["fellow_id"]
          },
          {
            foreignKeyName: "alumni_fellow_id_fkey"
            columns: ["fellow_id"]
            isOneToOne: true
            referencedRelation: "fellows"
            referencedColumns: ["id"]
          },
        ]
      }
      alumni_updates: {
        Row: {
          alumni_id: string
          body: string | null
          created_at: string
          happened_on: string | null
          id: string
          kind: string
          title: string
        }
        Insert: {
          alumni_id: string
          body?: string | null
          created_at?: string
          happened_on?: string | null
          id?: string
          kind?: string
          title: string
        }
        Update: {
          alumni_id?: string
          body?: string | null
          created_at?: string
          happened_on?: string | null
          id?: string
          kind?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "alumni_updates_alumni_id_fkey"
            columns: ["alumni_id"]
            isOneToOne: false
            referencedRelation: "alumni"
            referencedColumns: ["id"]
          },
        ]
      }
      announcements: {
        Row: {
          batch_id: string | null
          body: string
          category: Database["public"]["Enums"]["announcement_category"]
          created_by: string | null
          id: string
          is_pinned: boolean
          published_at: string
          show_on_website: boolean
          title: string
        }
        Insert: {
          batch_id?: string | null
          body: string
          category?: Database["public"]["Enums"]["announcement_category"]
          created_by?: string | null
          id?: string
          is_pinned?: boolean
          published_at?: string
          show_on_website?: boolean
          title: string
        }
        Update: {
          batch_id?: string | null
          body?: string
          category?: Database["public"]["Enums"]["announcement_category"]
          created_by?: string | null
          id?: string
          is_pinned?: boolean
          published_at?: string
          show_on_website?: boolean
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "announcements_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "announcements_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      application_events: {
        Row: {
          actor_id: string | null
          application_id: string
          created_at: string
          from_status: Database["public"]["Enums"]["application_status"] | null
          id: number
          note: string | null
          to_status: Database["public"]["Enums"]["application_status"]
        }
        Insert: {
          actor_id?: string | null
          application_id: string
          created_at?: string
          from_status?: Database["public"]["Enums"]["application_status"] | null
          id?: never
          note?: string | null
          to_status: Database["public"]["Enums"]["application_status"]
        }
        Update: {
          actor_id?: string | null
          application_id?: string
          created_at?: string
          from_status?: Database["public"]["Enums"]["application_status"] | null
          id?: never
          note?: string | null
          to_status?: Database["public"]["Enums"]["application_status"]
        }
        Relationships: [
          {
            foreignKeyName: "application_events_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "application_events_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
        ]
      }
      application_reviews: {
        Row: {
          application_id: string
          created_at: string
          id: string
          notes: string | null
          recommendation: string
          reviewer_id: string
          score_communication: number
          score_experience: number
          score_fit: number
          score_motivation: number
          total: number | null
        }
        Insert: {
          application_id: string
          created_at?: string
          id?: string
          notes?: string | null
          recommendation: string
          reviewer_id: string
          score_communication: number
          score_experience: number
          score_fit: number
          score_motivation: number
          total?: number | null
        }
        Update: {
          application_id?: string
          created_at?: string
          id?: string
          notes?: string | null
          recommendation?: string
          reviewer_id?: string
          score_communication?: number
          score_experience?: number
          score_fit?: number
          score_motivation?: number
          total?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "application_reviews_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "application_reviews_reviewer_id_fkey"
            columns: ["reviewer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      applications: {
        Row: {
          admin_notes: string | null
          assigned_reviewer: string | null
          batch_id: string | null
          created_at: string
          cv_path: string | null
          date_of_birth: string | null
          district: string | null
          education_level: string
          email: string
          experience_level: string
          field_of_study: string | null
          focus_area: string | null
          full_name: string
          gender: string | null
          id: string
          institution: string | null
          linkedin_url: string | null
          motivation: string
          occupation: string | null
          phone: string | null
          policy_idea: string | null
          ref_code: string
          state: string
          status: Database["public"]["Enums"]["application_status"]
          updated_at: string
          user_id: string | null
        }
        Insert: {
          admin_notes?: string | null
          assigned_reviewer?: string | null
          batch_id?: string | null
          created_at?: string
          cv_path?: string | null
          date_of_birth?: string | null
          district?: string | null
          education_level: string
          email: string
          experience_level: string
          field_of_study?: string | null
          focus_area?: string | null
          full_name: string
          gender?: string | null
          id?: string
          institution?: string | null
          linkedin_url?: string | null
          motivation: string
          occupation?: string | null
          phone?: string | null
          policy_idea?: string | null
          ref_code?: string
          state: string
          status?: Database["public"]["Enums"]["application_status"]
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          admin_notes?: string | null
          assigned_reviewer?: string | null
          batch_id?: string | null
          created_at?: string
          cv_path?: string | null
          date_of_birth?: string | null
          district?: string | null
          education_level?: string
          email?: string
          experience_level?: string
          field_of_study?: string | null
          focus_area?: string | null
          full_name?: string
          gender?: string | null
          id?: string
          institution?: string | null
          linkedin_url?: string | null
          motivation?: string
          occupation?: string | null
          phone?: string | null
          policy_idea?: string | null
          ref_code?: string
          state?: string
          status?: Database["public"]["Enums"]["application_status"]
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "applications_assigned_reviewer_fkey"
            columns: ["assigned_reviewer"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "applications_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "applications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      assignment_targets: {
        Row: {
          assignment_id: string
          fellow_id: string
        }
        Insert: {
          assignment_id: string
          fellow_id: string
        }
        Update: {
          assignment_id?: string
          fellow_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "assignment_targets_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "assignments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assignment_targets_fellow_id_fkey"
            columns: ["fellow_id"]
            isOneToOne: false
            referencedRelation: "fellow_attendance_summary"
            referencedColumns: ["fellow_id"]
          },
          {
            foreignKeyName: "assignment_targets_fellow_id_fkey"
            columns: ["fellow_id"]
            isOneToOne: false
            referencedRelation: "fellows"
            referencedColumns: ["id"]
          },
        ]
      }
      assignments: {
        Row: {
          attachment_path: string | null
          batch_id: string | null
          created_at: string
          created_by: string | null
          due_at: string
          id: string
          instructions: string
          is_individual: boolean
          max_score: number
          module_id: string | null
          title: string
        }
        Insert: {
          attachment_path?: string | null
          batch_id?: string | null
          created_at?: string
          created_by?: string | null
          due_at: string
          id?: string
          instructions: string
          is_individual?: boolean
          max_score?: number
          module_id?: string | null
          title: string
        }
        Update: {
          attachment_path?: string | null
          batch_id?: string | null
          created_at?: string
          created_by?: string | null
          due_at?: string
          id?: string
          instructions?: string
          is_individual?: boolean
          max_score?: number
          module_id?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "assignments_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assignments_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assignments_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "modules"
            referencedColumns: ["id"]
          },
        ]
      }
      attendance: {
        Row: {
          event_id: string
          fellow_id: string
          id: string
          marked_at: string
          marked_by: string | null
          note: string | null
          status: Database["public"]["Enums"]["attendance_status"]
        }
        Insert: {
          event_id: string
          fellow_id: string
          id?: string
          marked_at?: string
          marked_by?: string | null
          note?: string | null
          status: Database["public"]["Enums"]["attendance_status"]
        }
        Update: {
          event_id?: string
          fellow_id?: string
          id?: string
          marked_at?: string
          marked_by?: string | null
          note?: string | null
          status?: Database["public"]["Enums"]["attendance_status"]
        }
        Relationships: [
          {
            foreignKeyName: "attendance_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_fellow_id_fkey"
            columns: ["fellow_id"]
            isOneToOne: false
            referencedRelation: "fellow_attendance_summary"
            referencedColumns: ["fellow_id"]
          },
          {
            foreignKeyName: "attendance_fellow_id_fkey"
            columns: ["fellow_id"]
            isOneToOne: false
            referencedRelation: "fellows"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_marked_by_fkey"
            columns: ["marked_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_log: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          entity: string
          entity_id: string | null
          id: number
          meta: Json
        }
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          entity: string
          entity_id?: string | null
          id?: never
          meta?: Json
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          entity?: string
          entity_id?: string | null
          id?: never
          meta?: Json
        }
        Relationships: [
          {
            foreignKeyName: "audit_log_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      batches: {
        Row: {
          applications_open: boolean
          code: string
          created_at: string
          description: string | null
          ends_on: string | null
          id: string
          name: string
          starts_on: string | null
          status: Database["public"]["Enums"]["batch_status"]
        }
        Insert: {
          applications_open?: boolean
          code: string
          created_at?: string
          description?: string | null
          ends_on?: string | null
          id?: string
          name: string
          starts_on?: string | null
          status?: Database["public"]["Enums"]["batch_status"]
        }
        Update: {
          applications_open?: boolean
          code?: string
          created_at?: string
          description?: string | null
          ends_on?: string | null
          id?: string
          name?: string
          starts_on?: string | null
          status?: Database["public"]["Enums"]["batch_status"]
        }
        Relationships: []
      }
      contact_messages: {
        Row: {
          created_at: string
          email: string
          id: string
          is_resolved: boolean
          message: string
          name: string
          topic: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          is_resolved?: boolean
          message: string
          name: string
          topic?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          is_resolved?: boolean
          message?: string
          name?: string
          topic?: string
        }
        Relationships: []
      }
      credentials: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          body: string | null
          created_at: string
          eligibility: Json
          fellow_id: string
          id: string
          issued_at: string | null
          kind: Database["public"]["Enums"]["credential_kind"]
          revoked_reason: string | null
          serial: string
          signatory_name: string | null
          signatory_title: string | null
          status: Database["public"]["Enums"]["credential_status"]
          title: string
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          body?: string | null
          created_at?: string
          eligibility?: Json
          fellow_id: string
          id?: string
          issued_at?: string | null
          kind: Database["public"]["Enums"]["credential_kind"]
          revoked_reason?: string | null
          serial: string
          signatory_name?: string | null
          signatory_title?: string | null
          status?: Database["public"]["Enums"]["credential_status"]
          title: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          body?: string | null
          created_at?: string
          eligibility?: Json
          fellow_id?: string
          id?: string
          issued_at?: string | null
          kind?: Database["public"]["Enums"]["credential_kind"]
          revoked_reason?: string | null
          serial?: string
          signatory_name?: string | null
          signatory_title?: string | null
          status?: Database["public"]["Enums"]["credential_status"]
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "credentials_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "credentials_fellow_id_fkey"
            columns: ["fellow_id"]
            isOneToOne: false
            referencedRelation: "fellow_attendance_summary"
            referencedColumns: ["fellow_id"]
          },
          {
            foreignKeyName: "credentials_fellow_id_fkey"
            columns: ["fellow_id"]
            isOneToOne: false
            referencedRelation: "fellows"
            referencedColumns: ["id"]
          },
        ]
      }
      event_registrations: {
        Row: {
          created_at: string
          event_id: string
          fellow_id: string
        }
        Insert: {
          created_at?: string
          event_id: string
          fellow_id: string
        }
        Update: {
          created_at?: string
          event_id?: string
          fellow_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_registrations_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_registrations_fellow_id_fkey"
            columns: ["fellow_id"]
            isOneToOne: false
            referencedRelation: "fellow_attendance_summary"
            referencedColumns: ["fellow_id"]
          },
          {
            foreignKeyName: "event_registrations_fellow_id_fkey"
            columns: ["fellow_id"]
            isOneToOne: false
            referencedRelation: "fellows"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          batch_id: string | null
          capacity: number | null
          cover_url: string | null
          created_at: string
          created_by: string | null
          description: string | null
          ends_at: string | null
          id: string
          is_public: boolean
          kind: Database["public"]["Enums"]["event_kind"]
          registration_required: boolean
          speaker: string | null
          starts_at: string
          title: string
          venue: string | null
        }
        Insert: {
          batch_id?: string | null
          capacity?: number | null
          cover_url?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          ends_at?: string | null
          id?: string
          is_public?: boolean
          kind: Database["public"]["Enums"]["event_kind"]
          registration_required?: boolean
          speaker?: string | null
          starts_at: string
          title: string
          venue?: string | null
        }
        Update: {
          batch_id?: string | null
          capacity?: number | null
          cover_url?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          ends_at?: string | null
          id?: string
          is_public?: boolean
          kind?: Database["public"]["Enums"]["event_kind"]
          registration_required?: boolean
          speaker?: string | null
          starts_at?: string
          title?: string
          venue?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "events_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      faqs: {
        Row: {
          answer: string
          category: string
          id: string
          is_published: boolean
          question: string
          sort: number
        }
        Insert: {
          answer: string
          category?: string
          id?: string
          is_published?: boolean
          question: string
          sort?: number
        }
        Update: {
          answer?: string
          category?: string
          id?: string
          is_published?: boolean
          question?: string
          sort?: number
        }
        Relationships: []
      }
      feedback: {
        Row: {
          comments: string | null
          created_at: string
          event_id: string | null
          fellow_id: string
          id: string
          is_anonymous: boolean
          kind: Database["public"]["Enums"]["feedback_kind"]
          mentor_id: string | null
          rating: number
        }
        Insert: {
          comments?: string | null
          created_at?: string
          event_id?: string | null
          fellow_id: string
          id?: string
          is_anonymous?: boolean
          kind: Database["public"]["Enums"]["feedback_kind"]
          mentor_id?: string | null
          rating: number
        }
        Update: {
          comments?: string | null
          created_at?: string
          event_id?: string | null
          fellow_id?: string
          id?: string
          is_anonymous?: boolean
          kind?: Database["public"]["Enums"]["feedback_kind"]
          mentor_id?: string | null
          rating?: number
        }
        Relationships: [
          {
            foreignKeyName: "feedback_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feedback_fellow_id_fkey"
            columns: ["fellow_id"]
            isOneToOne: false
            referencedRelation: "fellow_attendance_summary"
            referencedColumns: ["fellow_id"]
          },
          {
            foreignKeyName: "feedback_fellow_id_fkey"
            columns: ["fellow_id"]
            isOneToOne: false
            referencedRelation: "fellows"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feedback_mentor_id_fkey"
            columns: ["mentor_id"]
            isOneToOne: false
            referencedRelation: "mentors"
            referencedColumns: ["id"]
          },
        ]
      }
      fellows: {
        Row: {
          batch_id: string | null
          created_at: string
          current_stage: number
          id: string
          joined_on: string | null
          mentor_id: string | null
          notes: string | null
          profile_id: string
          status: Database["public"]["Enums"]["fellow_status"]
        }
        Insert: {
          batch_id?: string | null
          created_at?: string
          current_stage?: number
          id?: string
          joined_on?: string | null
          mentor_id?: string | null
          notes?: string | null
          profile_id: string
          status?: Database["public"]["Enums"]["fellow_status"]
        }
        Update: {
          batch_id?: string | null
          created_at?: string
          current_stage?: number
          id?: string
          joined_on?: string | null
          mentor_id?: string | null
          notes?: string | null
          profile_id?: string
          status?: Database["public"]["Enums"]["fellow_status"]
        }
        Relationships: [
          {
            foreignKeyName: "fellows_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fellows_mentor_id_fkey"
            columns: ["mentor_id"]
            isOneToOne: false
            referencedRelation: "mentors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fellows_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      gallery_items: {
        Row: {
          album: string
          caption: string | null
          created_at: string
          event_id: string | null
          id: string
          is_published: boolean
          kind: string
          sort: number
          title: string
          url: string
        }
        Insert: {
          album?: string
          caption?: string | null
          created_at?: string
          event_id?: string | null
          id?: string
          is_published?: boolean
          kind?: string
          sort?: number
          title: string
          url: string
        }
        Update: {
          album?: string
          caption?: string | null
          created_at?: string
          event_id?: string | null
          id?: string
          is_published?: boolean
          kind?: string
          sort?: number
          title?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "gallery_items_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      interviews: {
        Row: {
          application_id: string
          created_at: string
          created_by: string | null
          id: string
          location: string | null
          mode: string
          notes: string | null
          panel: string | null
          scheduled_at: string
          score: number | null
          status: string
        }
        Insert: {
          application_id: string
          created_at?: string
          created_by?: string | null
          id?: string
          location?: string | null
          mode?: string
          notes?: string | null
          panel?: string | null
          scheduled_at: string
          score?: number | null
          status?: string
        }
        Update: {
          application_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          location?: string | null
          mode?: string
          notes?: string | null
          panel?: string | null
          scheduled_at?: string
          score?: number | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "interviews_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "interviews_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      journey_stages: {
        Row: {
          description: string
          id: string
          key: string
          stage_no: number
          title: string
          week_label: string
        }
        Insert: {
          description: string
          id?: string
          key: string
          stage_no: number
          title: string
          week_label: string
        }
        Update: {
          description?: string
          id?: string
          key?: string
          stage_no?: number
          title?: string
          week_label?: string
        }
        Relationships: []
      }
      media_coverage: {
        Row: {
          created_at: string
          headline: string
          id: string
          is_published: boolean
          medium: Database["public"]["Enums"]["media_medium"]
          outlet: string
          published_on: string
          summary: string | null
          url: string | null
        }
        Insert: {
          created_at?: string
          headline: string
          id?: string
          is_published?: boolean
          medium: Database["public"]["Enums"]["media_medium"]
          outlet: string
          published_on: string
          summary?: string | null
          url?: string | null
        }
        Update: {
          created_at?: string
          headline?: string
          id?: string
          is_published?: boolean
          medium?: Database["public"]["Enums"]["media_medium"]
          outlet?: string
          published_on?: string
          summary?: string | null
          url?: string | null
        }
        Relationships: []
      }
      mentor_questions: {
        Row: {
          answer: string | null
          answered_at: string | null
          created_at: string
          fellow_id: string
          id: string
          mentor_id: string
          question: string
        }
        Insert: {
          answer?: string | null
          answered_at?: string | null
          created_at?: string
          fellow_id: string
          id?: string
          mentor_id: string
          question: string
        }
        Update: {
          answer?: string | null
          answered_at?: string | null
          created_at?: string
          fellow_id?: string
          id?: string
          mentor_id?: string
          question?: string
        }
        Relationships: [
          {
            foreignKeyName: "mentor_questions_fellow_id_fkey"
            columns: ["fellow_id"]
            isOneToOne: false
            referencedRelation: "fellow_attendance_summary"
            referencedColumns: ["fellow_id"]
          },
          {
            foreignKeyName: "mentor_questions_fellow_id_fkey"
            columns: ["fellow_id"]
            isOneToOne: false
            referencedRelation: "fellows"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mentor_questions_mentor_id_fkey"
            columns: ["mentor_id"]
            isOneToOne: false
            referencedRelation: "mentors"
            referencedColumns: ["id"]
          },
        ]
      }
      mentor_sessions: {
        Row: {
          agenda: string | null
          created_at: string
          duration_min: number
          fellow_id: string
          id: string
          meeting_link: string | null
          mentor_id: string
          mentor_notes: string | null
          scheduled_at: string
          status: Database["public"]["Enums"]["mentor_session_status"]
        }
        Insert: {
          agenda?: string | null
          created_at?: string
          duration_min?: number
          fellow_id: string
          id?: string
          meeting_link?: string | null
          mentor_id: string
          mentor_notes?: string | null
          scheduled_at: string
          status?: Database["public"]["Enums"]["mentor_session_status"]
        }
        Update: {
          agenda?: string | null
          created_at?: string
          duration_min?: number
          fellow_id?: string
          id?: string
          meeting_link?: string | null
          mentor_id?: string
          mentor_notes?: string | null
          scheduled_at?: string
          status?: Database["public"]["Enums"]["mentor_session_status"]
        }
        Relationships: [
          {
            foreignKeyName: "mentor_sessions_fellow_id_fkey"
            columns: ["fellow_id"]
            isOneToOne: false
            referencedRelation: "fellow_attendance_summary"
            referencedColumns: ["fellow_id"]
          },
          {
            foreignKeyName: "mentor_sessions_fellow_id_fkey"
            columns: ["fellow_id"]
            isOneToOne: false
            referencedRelation: "fellows"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mentor_sessions_mentor_id_fkey"
            columns: ["mentor_id"]
            isOneToOne: false
            referencedRelation: "mentors"
            referencedColumns: ["id"]
          },
        ]
      }
      mentors: {
        Row: {
          bio: string | null
          created_at: string
          designation: string | null
          email: string | null
          expertise: string[]
          full_name: string
          id: string
          is_active: boolean
          organisation: string | null
          photo_url: string | null
          profile_id: string | null
        }
        Insert: {
          bio?: string | null
          created_at?: string
          designation?: string | null
          email?: string | null
          expertise?: string[]
          full_name: string
          id?: string
          is_active?: boolean
          organisation?: string | null
          photo_url?: string | null
          profile_id?: string | null
        }
        Update: {
          bio?: string | null
          created_at?: string
          designation?: string | null
          email?: string | null
          expertise?: string[]
          full_name?: string
          id?: string
          is_active?: boolean
          organisation?: string | null
          photo_url?: string | null
          profile_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "mentors_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          audience: string
          batch_id: string | null
          body: string
          created_at: string
          email_status: string
          id: string
          kind: string
          read_at: string | null
          recipient_id: string | null
          send_email: boolean
          sender_id: string | null
          subject: string
        }
        Insert: {
          audience?: string
          batch_id?: string | null
          body: string
          created_at?: string
          email_status?: string
          id?: string
          kind?: string
          read_at?: string | null
          recipient_id?: string | null
          send_email?: boolean
          sender_id?: string | null
          subject: string
        }
        Update: {
          audience?: string
          batch_id?: string | null
          body?: string
          created_at?: string
          email_status?: string
          id?: string
          kind?: string
          read_at?: string | null
          recipient_id?: string | null
          send_email?: boolean
          sender_id?: string | null
          subject?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      module_completions: {
        Row: {
          completed_at: string
          fellow_id: string
          module_id: string
        }
        Insert: {
          completed_at?: string
          fellow_id: string
          module_id: string
        }
        Update: {
          completed_at?: string
          fellow_id?: string
          module_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "module_completions_fellow_id_fkey"
            columns: ["fellow_id"]
            isOneToOne: false
            referencedRelation: "fellow_attendance_summary"
            referencedColumns: ["fellow_id"]
          },
          {
            foreignKeyName: "module_completions_fellow_id_fkey"
            columns: ["fellow_id"]
            isOneToOne: false
            referencedRelation: "fellows"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "module_completions_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "modules"
            referencedColumns: ["id"]
          },
        ]
      }
      modules: {
        Row: {
          batch_id: string | null
          content_url: string | null
          created_at: string
          description: string | null
          facilitator: string | null
          file_path: string | null
          id: string
          is_published: boolean
          kind: Database["public"]["Enums"]["module_kind"]
          sort: number
          stage_no: number | null
          title: string
          week: number | null
        }
        Insert: {
          batch_id?: string | null
          content_url?: string | null
          created_at?: string
          description?: string | null
          facilitator?: string | null
          file_path?: string | null
          id?: string
          is_published?: boolean
          kind?: Database["public"]["Enums"]["module_kind"]
          sort?: number
          stage_no?: number | null
          title: string
          week?: number | null
        }
        Update: {
          batch_id?: string | null
          content_url?: string | null
          created_at?: string
          description?: string | null
          facilitator?: string | null
          file_path?: string | null
          id?: string
          is_published?: boolean
          kind?: Database["public"]["Enums"]["module_kind"]
          sort?: number
          stage_no?: number | null
          title?: string
          week?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "modules_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "modules_stage_no_fkey"
            columns: ["stage_no"]
            isOneToOne: false
            referencedRelation: "journey_stages"
            referencedColumns: ["stage_no"]
          },
        ]
      }
      posts: {
        Row: {
          attachment_url: string | null
          author_name: string | null
          body: string
          category: string | null
          cover_url: string | null
          created_at: string
          created_by: string | null
          excerpt: string | null
          id: string
          kind: Database["public"]["Enums"]["post_kind"]
          publish_at: string | null
          read_minutes: number
          slug: string
          status: Database["public"]["Enums"]["publish_status"]
          title: string
          updated_at: string
        }
        Insert: {
          attachment_url?: string | null
          author_name?: string | null
          body?: string
          category?: string | null
          cover_url?: string | null
          created_at?: string
          created_by?: string | null
          excerpt?: string | null
          id?: string
          kind?: Database["public"]["Enums"]["post_kind"]
          publish_at?: string | null
          read_minutes?: number
          slug: string
          status?: Database["public"]["Enums"]["publish_status"]
          title: string
          updated_at?: string
        }
        Update: {
          attachment_url?: string | null
          author_name?: string | null
          body?: string
          category?: string | null
          cover_url?: string | null
          created_at?: string
          created_by?: string | null
          excerpt?: string | null
          id?: string
          kind?: Database["public"]["Enums"]["post_kind"]
          publish_at?: string | null
          read_minutes?: number
          slug?: string
          status?: Database["public"]["Enums"]["publish_status"]
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "posts_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          created_at: string
          cv_path: string | null
          education: string | null
          email: string
          full_name: string
          id: string
          linkedin_url: string | null
          must_change_password: boolean
          phone: string | null
          portfolio_url: string | null
          role: Database["public"]["Enums"]["app_role"]
          skills: string[]
          state: string | null
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          cv_path?: string | null
          education?: string | null
          email: string
          full_name?: string
          id: string
          linkedin_url?: string | null
          must_change_password?: boolean
          phone?: string | null
          portfolio_url?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          skills?: string[]
          state?: string | null
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          cv_path?: string | null
          education?: string | null
          email?: string
          full_name?: string
          id?: string
          linkedin_url?: string | null
          must_change_password?: boolean
          phone?: string | null
          portfolio_url?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          skills?: string[]
          state?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      project_documents: {
        Row: {
          created_at: string
          file_path: string
          id: string
          kind: string
          name: string
          project_id: string
          uploaded_by: string | null
        }
        Insert: {
          created_at?: string
          file_path: string
          id?: string
          kind?: string
          name: string
          project_id: string
          uploaded_by?: string | null
        }
        Update: {
          created_at?: string
          file_path?: string
          id?: string
          kind?: string
          name?: string
          project_id?: string
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "project_documents_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_documents_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      project_milestones: {
        Row: {
          done_at: string | null
          due_on: string | null
          id: string
          is_done: boolean
          project_id: string
          sort: number
          title: string
        }
        Insert: {
          done_at?: string | null
          due_on?: string | null
          id?: string
          is_done?: boolean
          project_id: string
          sort?: number
          title: string
        }
        Update: {
          done_at?: string | null
          due_on?: string | null
          id?: string
          is_done?: boolean
          project_id?: string
          sort?: number
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_milestones_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      project_updates: {
        Row: {
          author_id: string | null
          body: string
          created_at: string
          id: string
          kind: string
          progress: number | null
          project_id: string
        }
        Insert: {
          author_id?: string | null
          body: string
          created_at?: string
          id?: string
          kind?: string
          progress?: number | null
          project_id: string
        }
        Update: {
          author_id?: string | null
          body?: string
          created_at?: string
          id?: string
          kind?: string
          progress?: number | null
          project_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_updates_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_updates_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          batch_id: string | null
          category: string
          cover_url: string | null
          created_at: string
          district: string | null
          fellow_id: string | null
          final_report_path: string | null
          id: string
          is_published: boolean
          mentor_id: string | null
          methodology: string | null
          metrics: Json
          objectives: string[]
          outcomes: string | null
          presentation_path: string | null
          progress: number
          published_at: string | null
          slug: string
          state: string | null
          status: Database["public"]["Enums"]["project_status"]
          summary: string | null
          title: string
          updated_at: string
        }
        Insert: {
          batch_id?: string | null
          category: string
          cover_url?: string | null
          created_at?: string
          district?: string | null
          fellow_id?: string | null
          final_report_path?: string | null
          id?: string
          is_published?: boolean
          mentor_id?: string | null
          methodology?: string | null
          metrics?: Json
          objectives?: string[]
          outcomes?: string | null
          presentation_path?: string | null
          progress?: number
          published_at?: string | null
          slug: string
          state?: string | null
          status?: Database["public"]["Enums"]["project_status"]
          summary?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          batch_id?: string | null
          category?: string
          cover_url?: string | null
          created_at?: string
          district?: string | null
          fellow_id?: string | null
          final_report_path?: string | null
          id?: string
          is_published?: boolean
          mentor_id?: string | null
          methodology?: string | null
          metrics?: Json
          objectives?: string[]
          outcomes?: string | null
          presentation_path?: string | null
          progress?: number
          published_at?: string | null
          slug?: string
          state?: string | null
          status?: Database["public"]["Enums"]["project_status"]
          summary?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "projects_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_fellow_id_fkey"
            columns: ["fellow_id"]
            isOneToOne: false
            referencedRelation: "fellow_attendance_summary"
            referencedColumns: ["fellow_id"]
          },
          {
            foreignKeyName: "projects_fellow_id_fkey"
            columns: ["fellow_id"]
            isOneToOne: false
            referencedRelation: "fellows"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_mentor_id_fkey"
            columns: ["mentor_id"]
            isOneToOne: false
            referencedRelation: "mentors"
            referencedColumns: ["id"]
          },
        ]
      }
      resources: {
        Row: {
          author: string | null
          category: Database["public"]["Enums"]["resource_category"]
          created_at: string
          created_by: string | null
          description: string | null
          file_path: string | null
          id: string
          published_on: string | null
          tags: string[]
          title: string
          url: string | null
        }
        Insert: {
          author?: string | null
          category: Database["public"]["Enums"]["resource_category"]
          created_at?: string
          created_by?: string | null
          description?: string | null
          file_path?: string | null
          id?: string
          published_on?: string | null
          tags?: string[]
          title: string
          url?: string | null
        }
        Update: {
          author?: string | null
          category?: Database["public"]["Enums"]["resource_category"]
          created_at?: string
          created_by?: string | null
          description?: string | null
          file_path?: string | null
          id?: string
          published_on?: string | null
          tags?: string[]
          title?: string
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "resources_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      site_settings: {
        Row: {
          key: string
          updated_at: string
          updated_by: string | null
          value: Json
        }
        Insert: {
          key: string
          updated_at?: string
          updated_by?: string | null
          value: Json
        }
        Update: {
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: Json
        }
        Relationships: [
          {
            foreignKeyName: "site_settings_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      social_posts: {
        Row: {
          asset_url: string | null
          campaign: string | null
          content: string
          created_at: string
          created_by: string | null
          id: string
          platform: string
          scheduled_for: string | null
          status: string
        }
        Insert: {
          asset_url?: string | null
          campaign?: string | null
          content: string
          created_at?: string
          created_by?: string | null
          id?: string
          platform: string
          scheduled_for?: string | null
          status?: string
        }
        Update: {
          asset_url?: string | null
          campaign?: string | null
          content?: string
          created_at?: string
          created_by?: string | null
          id?: string
          platform?: string
          scheduled_for?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "social_posts_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      submissions: {
        Row: {
          assignment_id: string
          body: string | null
          feedback: string | null
          fellow_id: string
          file_path: string | null
          id: string
          link_url: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          score: number | null
          status: Database["public"]["Enums"]["submission_status"]
          submitted_at: string
        }
        Insert: {
          assignment_id: string
          body?: string | null
          feedback?: string | null
          fellow_id: string
          file_path?: string | null
          id?: string
          link_url?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          score?: number | null
          status?: Database["public"]["Enums"]["submission_status"]
          submitted_at?: string
        }
        Update: {
          assignment_id?: string
          body?: string | null
          feedback?: string | null
          fellow_id?: string
          file_path?: string | null
          id?: string
          link_url?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          score?: number | null
          status?: Database["public"]["Enums"]["submission_status"]
          submitted_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "submissions_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "assignments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "submissions_fellow_id_fkey"
            columns: ["fellow_id"]
            isOneToOne: false
            referencedRelation: "fellow_attendance_summary"
            referencedColumns: ["fellow_id"]
          },
          {
            foreignKeyName: "submissions_fellow_id_fkey"
            columns: ["fellow_id"]
            isOneToOne: false
            referencedRelation: "fellows"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "submissions_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      fellow_attendance_summary: {
        Row: {
          attended: number | null
          fellow_id: string | null
          field_attended: number | null
          field_marked: number | null
          percent: number | null
          sessions_marked: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      admin_create_user: {
        Args: {
          p_email: string
          p_full_name: string
          p_password: string
          p_role: Database["public"]["Enums"]["app_role"]
        }
        Returns: string
      }
      admin_enrol_applicant: {
        Args: { p_application: string; p_password: string }
        Returns: string
      }
      admin_graduate_fellow: { Args: { p_fellow: string }; Returns: string }
      admin_overview: { Args: never; Returns: Json }
      assignment_visible_to_me: {
        Args: { a_batch: string; a_id: string; a_individual: boolean }
        Returns: boolean
      }
      can_access_project: { Args: { p: string }; Returns: boolean }
      has_role: {
        Args: { roles: Database["public"]["Enums"]["app_role"][] }
        Returns: boolean
      }
      is_admin: { Args: never; Returns: boolean }
      is_pr: { Args: never; Returns: boolean }
      is_team: { Args: never; Returns: boolean }
      mentors_fellow: { Args: { f: string }; Returns: boolean }
      my_batch_id: { Args: never; Returns: string }
      my_fellow_id: { Args: never; Returns: string }
      my_mentor_id: { Args: never; Returns: string }
      my_role: { Args: never; Returns: Database["public"]["Enums"]["app_role"] }
      public_stats: { Args: never; Returns: Json }
      submit_application: { Args: { p: Json }; Returns: string }
      track_application: {
        Args: { p_email: string; p_ref: string }
        Returns: {
          batch_name: string
          full_name: string
          interview_at: string
          ref_code: string
          status: Database["public"]["Enums"]["application_status"]
          submitted_at: string
          timeline: Json
        }[]
      }
      verify_credential: {
        Args: { p_serial: string }
        Returns: {
          batch_name: string
          holder: string
          issued_at: string
          kind: Database["public"]["Enums"]["credential_kind"]
          serial: string
          signatory_name: string
          signatory_title: string
          status: Database["public"]["Enums"]["credential_status"]
          title: string
        }[]
      }
    }
    Enums: {
      announcement_category:
        | "notice"
        | "update"
        | "deadline"
        | "event"
        | "communication"
      app_role:
        | "super_admin"
        | "fellowship_admin"
        | "pr_admin"
        | "mentor"
        | "reviewer"
        | "fellow"
        | "alumni"
        | "applicant"
      application_status:
        | "submitted"
        | "screening"
        | "shortlisted"
        | "on_hold"
        | "interview"
        | "selected"
        | "rejected"
        | "withdrawn"
      attendance_status: "present" | "late" | "absent" | "excused"
      batch_status: "planned" | "active" | "completed"
      credential_kind: "certificate" | "lor"
      credential_status:
        | "pending"
        | "eligible"
        | "approved"
        | "issued"
        | "revoked"
      event_kind:
        | "orientation"
        | "workshop"
        | "training"
        | "parliament_visit"
        | "field_visit"
        | "guest_lecture"
        | "mentor_meeting"
        | "fellowship_event"
        | "deadline"
        | "graduation"
      feedback_kind: "session" | "mentor" | "fellowship" | "exit"
      fellow_status: "active" | "on_leave" | "completed" | "withdrawn"
      media_medium: "newspaper" | "tv" | "digital"
      mentor_session_status:
        | "requested"
        | "confirmed"
        | "completed"
        | "cancelled"
      module_kind:
        | "module"
        | "workshop"
        | "reading"
        | "video"
        | "assignment"
        | "quiz"
        | "expert_session"
      post_kind: "news" | "story" | "press_release"
      project_status:
        | "proposed"
        | "approved"
        | "in_progress"
        | "submitted"
        | "completed"
        | "rejected"
      publish_status: "draft" | "scheduled" | "published" | "archived"
      resource_category:
        | "policy"
        | "research_paper"
        | "gov_report"
        | "parliamentary"
        | "reading"
        | "template"
      submission_status:
        | "submitted"
        | "approved"
        | "changes_requested"
        | "rejected"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      announcement_category: [
        "notice",
        "update",
        "deadline",
        "event",
        "communication",
      ],
      app_role: [
        "super_admin",
        "fellowship_admin",
        "pr_admin",
        "mentor",
        "reviewer",
        "fellow",
        "alumni",
        "applicant",
      ],
      application_status: [
        "submitted",
        "screening",
        "shortlisted",
        "on_hold",
        "interview",
        "selected",
        "rejected",
        "withdrawn",
      ],
      attendance_status: ["present", "late", "absent", "excused"],
      batch_status: ["planned", "active", "completed"],
      credential_kind: ["certificate", "lor"],
      credential_status: [
        "pending",
        "eligible",
        "approved",
        "issued",
        "revoked",
      ],
      event_kind: [
        "orientation",
        "workshop",
        "training",
        "parliament_visit",
        "field_visit",
        "guest_lecture",
        "mentor_meeting",
        "fellowship_event",
        "deadline",
        "graduation",
      ],
      feedback_kind: ["session", "mentor", "fellowship", "exit"],
      fellow_status: ["active", "on_leave", "completed", "withdrawn"],
      media_medium: ["newspaper", "tv", "digital"],
      mentor_session_status: [
        "requested",
        "confirmed",
        "completed",
        "cancelled",
      ],
      module_kind: [
        "module",
        "workshop",
        "reading",
        "video",
        "assignment",
        "quiz",
        "expert_session",
      ],
      post_kind: ["news", "story", "press_release"],
      project_status: [
        "proposed",
        "approved",
        "in_progress",
        "submitted",
        "completed",
        "rejected",
      ],
      publish_status: ["draft", "scheduled", "published", "archived"],
      resource_category: [
        "policy",
        "research_paper",
        "gov_report",
        "parliamentary",
        "reading",
        "template",
      ],
      submission_status: [
        "submitted",
        "approved",
        "changes_requested",
        "rejected",
      ],
    },
  },
} as const
