"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Article, Category } from "@/types";
import { getArticleBySlug, updateArticle, uploadImage } from "@/lib/api"; // We might need getArticleById if slug changes
import { CATEGORIES } from "@/lib/constants";
import { ArrowLeft, Loader2, Save, Upload, X } from "lucide-react";
import { supabase } from "@/lib/supabase"; // Direct access for fetching by ID if needed
import { toast } from "sonner";

export default function EditArticlePage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [article, setArticle] = useState<Article | null>(null);
  
  // Form state
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState<Category>("Мэдээ");
  const [coverImage, setCoverImage] = useState("");
  const [isTrending, setIsTrending] = useState(false);
  const [isFeatured, setIsFeatured] = useState(false);
  
  // Image upload state
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    async function fetchArticle() {
      // We need to fetch by ID, but our api.ts mostly uses slug. 
      // Let's fetch directly with supabase here or add getArticleById.
      // Using supabase directly for simplicity in this file.
      const { data, error } = await supabase
        .from("articles")
        .select("*")
        .eq("id", params.id)
        .single();

      if (error || !data) {
        toast.error("Мэдээ олдсонгүй!");
        router.push("/admin");
        return;
      }

      // Map data
      const mappedArticle: Article = {
        id: data.id,
        title: data.title,
        slug: data.slug,
        excerpt: data.excerpt,
        content: data.content,
        coverImage: data.cover_image,
        category: data.category as Category,
        author: { id: "admin", name: "Admin", avatar: "" },
        publishedAt: data.published_at,
        views: data.views,
        isTrending: data.is_trending,
        isFeatured: data.is_featured
      };

      setArticle(mappedArticle);
      setTitle(mappedArticle.title);
      setSlug(mappedArticle.slug);
      setExcerpt(mappedArticle.excerpt);
      setContent(mappedArticle.content);
      setCategory(mappedArticle.category);
      setCoverImage(mappedArticle.coverImage);
      setIsTrending(mappedArticle.isTrending || false);
      setIsFeatured(mappedArticle.isFeatured || false);
      setLoading(false);
    }

    fetchArticle();
  }, [params.id, router]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    
    setUploading(true);
    const uploadPromise = uploadImage(e.target.files[0]);

    toast.promise(uploadPromise, {
      loading: 'Зураг хуулж байна...',
      success: (url) => {
        setCoverImage(url);
        return 'Зураг амжилттай хуулагдлаа';
      },
      error: 'Зураг хуулахад алдаа гарлаа'
    });

    try {
      await uploadPromise;
    } catch (error) {
      console.error(error);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!article) return;

    setSaving(true);
    
    const updatePromise = updateArticle(article.id, {
      title,
      slug,
      excerpt,
      content,
      category,
      coverImage,
      isTrending,
      isFeatured
    });

    toast.promise(updatePromise, {
      loading: 'Мэдээг шинэчилж байна...',
      success: 'Мэдээ амжилттай шинэчлэгдлээ!',
      error: (err) => {
        if (err.message?.includes("row-level security")) {
          return "Хадгалах эрхгүй байна! Энэ мэдээг өөр админ үүсгэсэн эсвэл RLS тохиргоо буруу байна.";
        }
        return "Хадгалахад алдаа гарлаа!";
      }
    });

    try {
      await updatePromise;
      // Delay redirect slightly
      setTimeout(() => {
        router.push("/admin");
        router.refresh();
      }, 1000);
    } catch (error: any) {
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto pb-10">
      <div className="flex items-center gap-4 mb-8">
        <button 
          onClick={() => router.back()}
          className="p-2 hover:bg-gray-100 rounded-full transition-colors"
        >
          <ArrowLeft className="w-6 h-6 text-gray-600" />
        </button>
        <h1 className="text-2xl font-bold text-gray-900">Мэдээ засах</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Гарчиг</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Slug (URL)</label>
              <div className="flex">
                <span className="inline-flex items-center px-3 border border-r-0 border-gray-200 bg-gray-50 text-gray-500 rounded-l-lg text-sm">
                  /article/
                </span>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-200 rounded-r-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all font-mono text-sm"
                  required
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Ангилал</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-6 pt-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isTrending}
                  onChange={(e) => setIsTrending(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                />
                <span className="text-sm font-medium text-gray-700">Онцлох мэдээ</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                />
                <span className="text-sm font-medium text-gray-700">Их уншсан</span>
              </label>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Товч агуулга</label>
            <textarea
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              rows={3}
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-none"
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Үндсэн зураг</label>
            <div className="border-2 border-dashed border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors text-center">
              {coverImage ? (
                <div className="relative aspect-video w-full max-w-md mx-auto rounded-lg overflow-hidden group">
                  <img src={coverImage} alt="Cover" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setCoverImage("")}
                    className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="py-8">
                  <Upload className="w-10 h-10 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-500 mb-4">Зураг оруулах бол товшино уу</p>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    disabled={uploading}
                    className="hidden"
                    id="image-upload"
                  />
                  <label
                    htmlFor="image-upload"
                    className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer transition-colors"
                  >
                    {uploading ? "Хуулж байна..." : "Зураг сонгох"}
                  </label>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Дэлгэрэнгүй агуулга (HTML)</label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={15}
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all font-mono text-sm"
              required
            />
          </div>
        </div>

        <div className="flex justify-end gap-4">
          <button
            type="button"
            onClick={() => router.back()}
            className="px-6 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Болих
          </button>
          <button
            type="submit"
            disabled={saving || uploading}
            className="px-6 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 disabled:opacity-70"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Хадгалж байна...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Хадгалах
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}