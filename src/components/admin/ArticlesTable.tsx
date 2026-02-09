"use client";

import { useState } from "react";
import Link from "next/link";
import { Article } from "@/types";
import { Edit, Trash2, Search, ExternalLink } from "lucide-react";
import { deleteArticle } from "@/lib/api";
import { useRouter } from "next/navigation";

import { toast } from "sonner";

interface ArticlesTableProps {
  initialArticles: Article[];
}

export function ArticlesTable({ initialArticles }: ArticlesTableProps) {
  const [articles, setArticles] = useState(initialArticles);
  const [search, setSearch] = useState("");
  const router = useRouter();

  const filteredArticles = articles.filter(article => 
    article.title.toLowerCase().includes(search.toLowerCase()) ||
    article.category.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = async (id: string) => {
    if (confirm("Та энэ мэдээг устгахдаа итгэлтэй байна уу?")) {
      const deletePromise = deleteArticle(id);

      toast.promise(deletePromise, {
        loading: 'Устгаж байна...',
        success: () => {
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
      } catch (error) {
        console.error(error);
      }
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="p-4 border-b border-gray-100">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input 
            type="text" 
            placeholder="Хайх..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-gray-50">
            <tr className="text-gray-500 text-sm">
              <th className="py-3 px-6 font-medium">Гарчиг</th>
              <th className="py-3 px-6 font-medium">Ангилал</th>
              <th className="py-3 px-6 font-medium">Зохиогч</th>
              <th className="py-3 px-6 font-medium">Огноо</th>
              <th className="py-3 px-6 font-medium">Үйлдэл</th>
            </tr>
          </thead>
          <tbody className="text-sm divide-y divide-gray-100">
            {filteredArticles.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-gray-500">
                  Мэдээ олдсонгүй.
                </td>
              </tr>
            ) : (
              filteredArticles.map((article) => (
                <tr key={article.id} className="hover:bg-gray-50 transition-colors group">
                  <td className="py-3 px-6 font-medium text-gray-900 max-w-md truncate">
                    {article.title}
                  </td>
                  <td className="py-3 px-6">
                    <span className="inline-block px-2 py-1 bg-blue-50 text-blue-700 rounded text-xs font-medium">
                      {article.category}
                    </span>
                  </td>
                  <td className="py-3 px-6 text-gray-600">
                    {article.author.name}
                  </td>
                  <td className="py-3 px-6 text-gray-500">
                    {new Date(article.publishedAt).toLocaleDateString()}
                  </td>
                  <td className="py-3 px-6">
                    <div className="flex items-center space-x-3">
                      <Link 
                        href={`/article/${article.slug}`} 
                        target="_blank"
                        className="text-gray-400 hover:text-blue-600"
                        title="Web дээр үзэх"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </Link>
                      <Link 
                        href={`/admin/articles/${article.id}/edit`}
                        className="text-blue-600 hover:text-blue-800"
                        title="Засах"
                      >
                        <Edit className="w-4 h-4" />
                      </Link>
                      <button 
                        onClick={() => handleDelete(article.id)}
                        className="text-red-600 hover:text-red-800"
                        title="Устгах"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}