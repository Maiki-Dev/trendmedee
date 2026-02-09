import Link from "next/link";
import { getArticles } from "@/lib/api";
import { Plus } from "lucide-react";
import { ArticlesTable } from "@/components/admin/ArticlesTable";

export const revalidate = 0; // Disable cache to see latest changes

export default async function ArticlesPage() {
  const articles = await getArticles();

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <h1 className="text-3xl font-bold text-gray-900">Мэдээ</h1>
        <Link href="/admin/articles/new" className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
          <Plus className="w-5 h-5 mr-2" />
          Шинэ мэдээ
        </Link>
      </div>

      <ArticlesTable initialArticles={articles} />
    </div>
  );
}
