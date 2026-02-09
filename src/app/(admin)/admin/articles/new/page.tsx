"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CATEGORIES } from "@/lib/constants";
import { createArticle, uploadImage } from "@/lib/api";
import { Save, ArrowLeft, Image as ImageIcon, Upload } from "lucide-react";
import Link from "next/link";
import { Category } from "@/types";

import { toast } from "sonner";

export default function NewArticlePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    category: CATEGORIES[0] as Category,
    excerpt: "",
    content: "",
    coverImage: "",
    isTrending: false,
    isBreaking: false,
    isFeatured: false
  });

  // Auto-generate slug from title
  const generateSlug = (text: string) => {
    return text
      .toLowerCase()
      .replace(/[^\w\s-]/g, '') // Remove special characters
      .replace(/\s+/g, '-')     // Replace spaces with hyphens
      .replace(/--+/g, '-')     // Replace multiple hyphens with single hyphen
      .trim();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    if (name === "title" && !formData.slug) {
      // If title changes and slug is empty, auto-generate slug
      setFormData(prev => ({ 
        ...prev, 
        title: value,
        slug: generateSlug(value) 
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSlugChange = (e: React.ChangeEvent<HTMLInputElement>) => {
     setFormData(prev => ({ ...prev, slug: generateSlug(e.target.value) }));
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: checked }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImageFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let imageUrl = formData.coverImage;

      // Upload image if selected
      if (imageFile) {
        const uploadPromise = uploadImage(imageFile);
        toast.promise(uploadPromise, {
          loading: 'Зураг хуулж байна...',
          success: 'Зураг амжилттай хуулагдлаа',
          error: 'Зураг хуулахад алдаа гарлаа'
        });
        imageUrl = await uploadPromise;
      }

      const createPromise = createArticle({
        ...formData,
        coverImage: imageUrl
      });

      toast.promise(createPromise, {
        loading: 'Мэдээг хадгалж байна...',
        success: 'Мэдээ амжилттай хадгалагдлаа!',
        error: (err) => {
          if (err.message?.includes("row-level security")) {
            return "Хадгалах эрхгүй байна! RLS тохиргоог шалгана уу.";
          }
          return `Алдаа гарлаа: ${err.message}`;
        }
      });

      await createPromise;
      
      // Delay redirect slightly to show success toast
      setTimeout(() => {
        router.push("/admin/articles");
      }, 1500);
      
    } catch (error) {
      console.error(error);
      // Toast is already handled by toast.promise
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center mb-6">
        <Link href="/admin/articles" className="mr-4 p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Шинэ мэдээ нэмэх</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div className="space-y-2">
               <label className="text-sm font-medium text-gray-700">Гарчиг</label>
               <input 
                 name="title"
                 value={formData.title}
                 onChange={handleInputChange}
                 type="text" 
                 required
                 className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                 placeholder="Мэдээний гарчиг..."
               />
             </div>
             
             <div className="space-y-2">
               <label className="text-sm font-medium text-gray-700">Slug (URL)</label>
               <div className="flex">
                  <span className="inline-flex items-center px-3 border border-r-0 border-gray-200 bg-gray-50 text-gray-500 rounded-l-lg text-sm">
                    /article/
                  </span>
                  <input 
                    name="slug"
                    value={formData.slug}
                    onChange={handleSlugChange}
                    type="text" 
                    required
                    className="w-full px-4 py-2 border border-gray-200 rounded-r-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
                    placeholder="news-title-slug"
                  />
               </div>
               <p className="text-xs text-gray-500">Автоматаар үүснэ, эсвэл гараар бичиж болно.</p>
             </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div className="space-y-2">
               <label className="text-sm font-medium text-gray-700">Ангилал</label>
               <select 
                 name="category"
                 value={formData.category}
                 onChange={handleInputChange}
                 className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
               >
                 {CATEGORIES.map(cat => (
                   <option key={cat} value={cat}>{cat}</option>
                 ))}
               </select>
             </div>
             
             <div className="space-y-2">
               <label className="text-sm font-medium text-gray-700">Зураг</label>
               <div className="flex flex-col space-y-2">
                  <div className="flex">
                    <span className="inline-flex items-center px-3 border border-r-0 border-gray-200 bg-gray-50 text-gray-500 rounded-l-lg">
                      <ImageIcon className="w-4 h-4" />
                    </span>
                    <input 
                      name="coverImage"
                      value={formData.coverImage}
                      onChange={handleInputChange}
                      type="url" 
                      className="w-full px-4 py-2 border border-gray-200 rounded-r-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="https://example.com/image.jpg (Optional URL)"
                    />
                  </div>
                  <div className="flex items-center">
                    <span className="text-xs text-gray-500 mr-2">Эсвэл файл хуулах:</span>
                    <input 
                      type="file" 
                      accept="image/*"
                      onChange={handleFileChange}
                      className="text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                    />
                  </div>
               </div>
             </div>
          </div>

          <div className="space-y-2">
             <label className="text-sm font-medium text-gray-700">Товч агуулга</label>
             <textarea 
               name="excerpt"
               value={formData.excerpt}
               onChange={handleInputChange}
               rows={3}
               className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
               placeholder="Мэдээний товч..."
             />
          </div>

          <div className="space-y-2">
             <label className="text-sm font-medium text-gray-700">Үндсэн агуулга (HTML)</label>
             <textarea 
               name="content"
               value={formData.content}
               onChange={handleInputChange}
               rows={10}
               className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
               placeholder="<p>Мэдээний агуулга...</p>"
             />
             <p className="text-xs text-gray-500">Энд HTML код бичиж болно.</p>
          </div>

          <div className="flex items-center space-x-6 pt-4 border-t border-gray-100">
             <label className="flex items-center space-x-2 cursor-pointer">
               <input 
                 name="isFeatured"
                 checked={formData.isFeatured}
                 onChange={handleCheckboxChange}
                 type="checkbox" 
                 className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500" 
               />
               <span className="text-sm text-gray-700">Онцлох мэдээ</span>
             </label>
             
             <label className="flex items-center space-x-2 cursor-pointer">
               <input 
                 name="isTrending"
                 checked={formData.isTrending}
                 onChange={handleCheckboxChange}
                 type="checkbox" 
                 className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500" 
               />
               <span className="text-sm text-gray-700">Тренд</span>
             </label>
             
             <label className="flex items-center space-x-2 cursor-pointer">
               <input 
                 name="isBreaking"
                 checked={formData.isBreaking}
                 onChange={handleCheckboxChange}
                 type="checkbox" 
                 className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500" 
               />
               <span className="text-sm text-gray-700">Breaking News</span>
             </label>
          </div>
        </div>

        <div className="flex justify-end">
           <button 
             type="submit" 
             disabled={loading}
             className="flex items-center px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
           >
             <Save className="w-5 h-5 mr-2" />
             {loading ? "Хадгалж байна..." : "Нийтлэх"}
           </button>
        </div>
      </form>
    </div>
  );
}
