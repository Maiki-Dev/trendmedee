import { supabase, isSupabaseConfigured } from "./supabase";
import { Article, Category } from "@/types";

// Helper to map Supabase result to Article type
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mapArticle = (data: any): Article => ({
  id: data.id,
  title: data.title,
  slug: data.slug,
  excerpt: data.excerpt,
  content: data.content,
  coverImage: data.cover_image,
  category: data.category as Category,
  author: {
    id: data.author_id || "unknown",
    name: data.author_name || "Unknown",
    avatar: data.author_avatar || "/avatars/default.png",
  },
  publishedAt: data.published_at,
  views: data.views,
  isTrending: data.is_trending,
  isBreaking: data.is_breaking,
  isFeatured: data.is_featured,
});

export async function getArticles() {
  if (!isSupabaseConfigured()) {
    console.warn("Supabase not configured, returning empty array for getArticles");
    return [];
  }

  const { data, error } = await supabase
    .from("articles")
    .select("*")
    .order("published_at", { ascending: false });

  if (error) {
    console.error("Error fetching articles:", error);
    return [];
  }

  return data.map(mapArticle);
}

export async function getArticleBySlug(slug: string) {
  if (!isSupabaseConfigured()) return null;

  const { data, error } = await supabase
    .from("articles")
    .select("*")
    .eq("slug", slug)
    .single();

  if (error) {
    console.error(`Error fetching article ${slug}:`, error);
    return null;
  }

  return mapArticle(data);
}

export async function getArticlesByCategory(category: string) {
  if (!isSupabaseConfigured()) return [];

  const { data, error } = await supabase
    .from("articles")
    .select("*")
    .eq("category", category)
    .order("published_at", { ascending: false });

  if (error) {
    console.error(`Error fetching articles for category ${category}:`, error);
    return [];
  }

  return data.map(mapArticle);
}

export async function getTrendingArticles() {
  if (!isSupabaseConfigured()) return [];

  const { data, error } = await supabase
    .from("articles")
    .select("*")
    .order("views", { ascending: false })
    .limit(10);

  if (error) {
    console.error("Error fetching trending articles:", error);
    return [];
  }

  return data.map(mapArticle);
}

export async function incrementViews(id: string) {
  const { error } = await supabase.rpc('increment_views', { article_id: id });
  if (error) console.error("Error incrementing views:", error);
}

export async function uploadImage(file: File) {
  const fileExt = file.name.split('.').pop();
  const fileName = `${Math.random().toString(36).substring(2, 15)}_${Date.now()}.${fileExt}`;
  const filePath = `${fileName}`;

  const { error: uploadError } = await supabase.storage
    .from('images')
    .upload(filePath, file);

  if (uploadError) {
    console.error("Supabase storage upload error:", uploadError);
    throw uploadError;
  }

  const { data } = supabase.storage.from('images').getPublicUrl(filePath);
  return data.publicUrl;
}

export async function createArticle(article: Omit<Article, "id" | "views" | "publishedAt" | "author">) {
  const { data: { user } } = await supabase.auth.getUser();
  console.log("Current User for Create:", user);

  if (!user) {
    console.error("User is not logged in. Cannot create article.");
    throw new Error("Та нэвтрээгүй байна. Дахин нэвтэрнэ үү.");
  }

  // Explicitly map camelCase fields to snake_case DB fields
  const dbArticle = {
    title: article.title,
    slug: article.slug,
    excerpt: article.excerpt,
    content: article.content,
    cover_image: article.coverImage,
    category: article.category,
    is_trending: article.isTrending,
    is_breaking: article.isBreaking,
    is_featured: article.isFeatured,
    author_id: user.id,
    author_name: user.user_metadata?.full_name || "Admin",
    author_avatar: user.user_metadata?.avatar_url || "/avatars/default.png",
    published_at: new Date().toISOString(),
    views: 0
  };

  const { data, error } = await supabase
    .from("articles")
    .insert([dbArticle])
    .select()
    .single();

  if (error) {
    console.error("Supabase insert error details:", JSON.stringify(error, null, 2));
    throw error;
  }

  return mapArticle(data);
}

export async function updateArticle(id: string, updates: Partial<Article>) {
  // Convert frontend camelCase fields to snake_case DB fields
  const dbUpdates: any = {};
  if (updates.title) dbUpdates.title = updates.title;
  if (updates.slug) dbUpdates.slug = updates.slug;
  if (updates.excerpt) dbUpdates.excerpt = updates.excerpt;
  if (updates.content) dbUpdates.content = updates.content;
  if (updates.coverImage) dbUpdates.cover_image = updates.coverImage;
  if (updates.category) dbUpdates.category = updates.category;
  if (updates.isTrending !== undefined) dbUpdates.is_trending = updates.isTrending;
  if (updates.isBreaking !== undefined) dbUpdates.is_breaking = updates.isBreaking;
  if (updates.isFeatured !== undefined) dbUpdates.is_featured = updates.isFeatured;

  const { data, error } = await supabase
    .from("articles")
    .update(dbUpdates)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    console.error("Supabase update error:", error);
    throw error;
  }
  return mapArticle(data);
}

export async function deleteArticle(id: string) {
  const { error } = await supabase
    .from("articles")
    .delete()
    .eq("id", id);

  if (error) {
    console.error("Supabase delete error:", error);
    throw error;
  }
}
