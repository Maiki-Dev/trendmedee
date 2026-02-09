import { NewsGrid } from "@/components/home/NewsGrid";
import { Sidebar } from "@/components/home/Sidebar";
import { Category } from "@/types";
import { getArticlesByCategory, getTrendingArticles } from "@/lib/api";
import { CATEGORIES } from "@/lib/constants";

interface CategoryPageProps {
  params: {
    category: string;
  };
}

export const revalidate = 60;

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { category } = await params;
  // Decode URI component because categories are in Mongolian (Cyrillic)
  const decodedCategory = decodeURIComponent(category);
  
  // Fetch data in parallel
  const [categoryArticles, trendingArticles] = await Promise.all([
    getArticlesByCategory(decodedCategory),
    getTrendingArticles()
  ]);

  return (
    <div className="container mx-auto px-4 md:px-6 py-8">
      <div className="flex items-center mb-8 border-b border-gray-200 pb-4">
        <h1 className="text-3xl font-bold text-blue-900 uppercase tracking-wide">
          {decodedCategory}
        </h1>
        <span className="ml-4 px-3 py-1 bg-gray-100 text-gray-500 rounded-full text-sm font-medium">
          {categoryArticles.length} мэдээ
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
           {categoryArticles.length > 0 ? (
             <NewsGrid articles={categoryArticles} />
           ) : (
             <div className="text-center py-20 text-gray-500">
               Энэ ангилалд одоогоор мэдээ байхгүй байна.
             </div>
           )}
        </div>
        
        <div className="hidden lg:block lg:col-span-1">
           <Sidebar trendingArticles={trendingArticles} />
        </div>
      </div>
    </div>
  );
}
