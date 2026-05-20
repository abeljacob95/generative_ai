export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      generated_contents: {
        Row: {
          id: string;
          user_id: string;
          topic: string;
          content_type: string;
          tone: string;
          length: string;
          generated_text: string;
          word_count: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          topic: string;
          content_type: string;
          tone: string;
          length: string;
          generated_text: string;
          word_count: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          topic?: string;
          content_type?: string;
          tone?: string;
          length?: string;
          generated_text?: string;
          word_count?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      generated_posters: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          description: string;
          style: string;
          color_scheme: string;
          size: string;
          image_url: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          description: string;
          style: string;
          color_scheme: string;
          size: string;
          image_url: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          description?: string;
          style?: string;
          color_scheme?: string;
          size?: string;
          image_url?: string;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}

export type GeneratedContent =
  Database["public"]["Tables"]["generated_contents"]["Row"];
export type GeneratedPoster =
  Database["public"]["Tables"]["generated_posters"]["Row"];
