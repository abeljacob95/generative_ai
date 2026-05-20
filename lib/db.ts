import type { GenerateContentInput } from "@/lib/content-generation";
import type { GeneratePosterInput } from "@/lib/poster-generation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";

export async function saveGeneratedContent(
  input: GenerateContentInput,
  generatedText: string,
  wordCount: number,
  userId: string
): Promise<string | null> {
  if (!isSupabaseConfigured()) return null;

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("generated_contents")
      .insert({
        user_id: userId,
        topic: input.topic,
        content_type: input.contentType,
        tone: input.tone,
        length: input.length,
        generated_text: generatedText,
        word_count: wordCount,
      })
      .select("id")
      .single();

    if (error) {
      console.error("[db] saveGeneratedContent:", error.message);
      return null;
    }

    return data.id;
  } catch (err) {
    console.error("[db] saveGeneratedContent:", err);
    return null;
  }
}

export async function saveGeneratedPoster(
  input: GeneratePosterInput,
  imageUrl: string,
  userId: string
): Promise<string | null> {
  if (!isSupabaseConfigured()) return null;

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("generated_posters")
      .insert({
        user_id: userId,
        title: input.title,
        description: input.description,
        style: input.style,
        color_scheme: input.colorScheme,
        size: input.size,
        image_url: imageUrl,
      })
      .select("id")
      .single();

    if (error) {
      console.error("[db] saveGeneratedPoster:", error.message);
      return null;
    }

    return data.id;
  } catch (err) {
    console.error("[db] saveGeneratedPoster:", err);
    return null;
  }
}

import { sanitizeSearchInput } from "@/lib/sanitize";

export function sanitizeSearchTerm(term: string): string {
  return sanitizeSearchInput(term);
}
