/**
 * Database contract for supabase-js, matching supabase/migrations/.
 * Hand-maintained in the same shape as `supabase gen types typescript`, so it
 * can be replaced by generated output once the project is linked:
 *   npx supabase gen types typescript --project-id <ref> > src/types/database.ts
 */

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Mood = 'happy' | 'calm' | 'grateful' | 'thoughtful' | 'sad' | 'stressed';

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          display_name: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          display_name?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          display_name?: string | null;
        };
        Relationships: [];
      };
      journal_entries: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          content: string;
          entry_date: string;
          mood: Mood | null;
          is_favorite: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          /** Defaults to auth.uid() in the database; never set from the client. */
          user_id?: string;
          title: string;
          content: string;
          entry_date?: string;
          mood?: Mood | null;
          is_favorite?: boolean;
        };
        Update: {
          title?: string;
          content?: string;
          entry_date?: string;
          mood?: Mood | null;
          is_favorite?: boolean;
        };
        Relationships: [];
      };
      journal_media: {
        Row: {
          id: string;
          entry_id: string;
          user_id: string;
          storage_path: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          entry_id: string;
          /** Defaults to auth.uid() in the database; never set from the client. */
          user_id?: string;
          storage_path: string;
        };
        Update: Record<string, never>;
        Relationships: [
          {
            foreignKeyName: 'journal_media_entry_id_fkey';
            columns: ['entry_id'];
            isOneToOne: false;
            referencedRelation: 'journal_entries';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Views: Record<never, never>;
    Functions: {
      get_journal_stats: {
        Args: Record<never, never>;
        Returns: Json;
      };
    };
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
}

export type Tables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Row'];
export type TablesInsert<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Insert'];
export type TablesUpdate<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Update'];
