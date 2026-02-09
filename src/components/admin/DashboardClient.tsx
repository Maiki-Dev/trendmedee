"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Eye, FileText, TrendingUp, Users, ExternalLink, Pencil, Trash2 } from "lucide-react";
import { Article } from "@/types";
import Link from "next/link";
import { deleteArticle } from "@/lib/api";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

interface DashboardClientProps {
  initialArticles: Article[];
}

export function DashboardClient({ initialArticles }: DashboardClientProps) {
  const [articles, setArticles] = useState<Article[]>(initialArticles);
  const [onlineUsers, setOnlineUsers] = useState(0);
  const router = useRouter();

  useEffect(() => {
    // 1. Listen for Article changes (Views, New articles)
    const articleChannel = supabase
      .channel('articles-db-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'articles',
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setArticles((prev) => [payload.new as Article, ...prev]);
          } else if (payload.eventType === 'UPDATE') {
            setArticles((prev) => 
              prev.map((article) => 
                article.id === payload.new.id ? { ...article, ...payload.new } : article
              )
            );
          } else if (payload.eventType === 'DELETE') {
            setArticles((prev) => prev.filter((article) => article.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    // 2. Listen for Online Users (Presence)
    const presenceChannel = supabase.channel('online-users');
    presenceChannel
      .on('presence', { event: 'sync' }, () => {
        const state = presenceChannel.presenceState();
        const count = Object.keys(state).length;
        setOnlineUsers(count);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(articleChannel);
      supabase.removeChannel(presenceChannel);
    };
  }, []);

  const handleDelete = async (id: string) => {
    // We can use a custom toast for confirmation if desired, 
    // but native confirm is still robust. 
    // Let's stick to confirm for safety, but show toast on success/error.
    if (confirm("Та энэ мэдээг устгахдаа итгэлтэй байна уу?")) {
      const deletePromise = deleteArticle(id);
      
      toast.promise(deletePromise, {
        loading: 'Устгаж байна...',
        success: () => {
           // UI update
           setArticles(prev => prev.filter(a => a.id !== id));
           router.refresh();
           return 'Мэдээ амжилттай устгагдлаа';
        },
        error: (err) => {
          if (err.message?.includes("row-level security")) {
            return "Устгах эрхгүй байна! Энэ мэдээг өөр админ үүсгэсэн эсвэл RLS тохиргоо буруу байна.";
          }
          return "Устгахад алдаа гарлаа!";
        }
      });

      try {
        await deletePromise;
      } catch (error: any) {
        console.error(error);
      }
    }
  };

  const totalViews = articles.reduce((acc, curr) => acc + (curr.views || 0), 0);
  const totalArticles = articles.length;
  const trendingCount = articles.filter(a => a.isTrending).length;

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Хяналтын самбар (Real-time)</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-500 text-sm font-medium">Нийт мэдээ</h3>
            <FileText className="w-5 h-5 text-blue-500" />
          </div>
          <p className="text-3xl font-bold text-gray-900">{totalArticles}</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-500 text-sm font-medium">Нийт хандалт</h3>
            <Eye className="w-5 h-5 text-green-500" />
          </div>
          <p className="text-3xl font-bold text-gray-900">{totalViews.toLocaleString()}</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-500 text-sm font-medium">Тренд мэдээ</h3>
            <TrendingUp className="w-5 h-5 text-red-500" />
          </div>
          <p className="text-3xl font-bold text-gray-900">{trendingCount}</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-500 text-sm font-medium">Идэвхтэй хэрэглэгч</h3>
            <Users className="w-5 h-5 text-purple-500" />
          </div>
          <div className="flex items-end">
            <p className="text-3xl font-bold text-gray-900">{onlineUsers}</p>
            <span className="ml-2 mb-1 flex h-3 w-3 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-gray-900">Сүүлд нэмэгдсэн мэдээ</h2>
            <Link href="/admin/articles" className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1">
              Бүгдийг харах &rarr;
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="text-gray-500 text-xs uppercase tracking-wider border-b border-gray-100">
                  <th className="pb-3 font-medium pl-4">Мэдээ</th>
                  <th className="pb-3 font-medium">Ангилал</th>
                  <th className="pb-3 font-medium">Нийтлэгдсэн</th>
                  <th className="pb-3 font-medium">Үзсэн</th>
                  <th className="pb-3 font-medium">Төлөв</th>
                  <th className="pb-3 font-medium text-right pr-4">Үйлдэл</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {articles.slice(0, 5).map((article) => (
                  <tr key={article.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/80 transition-colors group">
                    <td className="py-4 pl-4 pr-4">
                      <div className="flex items-center gap-3">
                        <div className="relative w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100 border border-gray-200">
                          <img 
                            src={article.coverImage || '/placeholder.png'} 
                            alt="" 
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = 'https://placehold.co/100x100?text=No+Image';
                            }}
                          />
                        </div>
                        <span className="font-medium text-gray-900 line-clamp-2 max-w-[200px] lg:max-w-xs" title={article.title}>
                          {article.title}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-2">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 border border-gray-200">
                        {article.category}
                      </span>
                    </td>
                    <td className="py-4 px-2 text-gray-500">
                      <div className="flex flex-col">
                        <span className="text-gray-900 font-medium">{new Date(article.publishedAt).toLocaleDateString()}</span>
                        <span className="text-xs">{new Date(article.publishedAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                      </div>
                    </td>
                    <td className="py-4 px-2">
                      <div className="flex items-center gap-1.5 text-gray-600">
                        <Eye className="w-4 h-4 text-gray-400" />
                        <span className="font-medium">{article.views?.toLocaleString() || 0}</span>
                      </div>
                    </td>
                    <td className="py-4 px-2">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 border border-green-200">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500 mr-1.5"></span>
                        Нийтлэгдсэн
                      </span>
                    </td>
                    <td className="py-4 pr-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Link href={`/article/${article.slug}`} target="_blank" className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Web дээр үзэх">
                          <ExternalLink className="w-4 h-4" />
                        </Link>
                        <Link href={`/admin/articles/${article.id}/edit`} className="p-2 text-gray-400 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-colors" title="Засах">
                          <Pencil className="w-4 h-4" />
                        </Link>
                        <button 
                          onClick={() => handleDelete(article.id)}
                          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" 
                          title="Устгах"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}