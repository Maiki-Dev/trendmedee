import { HeroSection } from "@/components/home/HeroSection";
import { NewsGrid } from "@/components/home/NewsGrid";
import { Sidebar } from "@/components/home/Sidebar";
import { getArticles, getTrendingArticles } from "@/lib/api";

export const revalidate = 60; // Revalidate every 60 seconds

export default async function Home() {
  const articles = await getArticles();
  const trendingArticles = await getTrendingArticles();

  return (
    <div className="container mx-auto px-4 md:px-6 py-8">
      {/* Hero Section */}
      <HeroSection articles={articles} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2">
           <h2 className="text-2xl font-bold mb-6 text-gray-900 border-l-4 border-blue-600 pl-3">
             Сүүлийн үеийн мэдээ
           </h2>
           <NewsGrid articles={articles.slice(4)} />
        </div>

        {/* Sidebar */}
        <div className="hidden lg:block lg:col-span-1">
          <Sidebar trendingArticles={trendingArticles} />
        </div>
      </div>
    </div>
  );
}
