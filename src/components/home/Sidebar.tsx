import Link from "next/link";
import { Article } from "@/types";
import { TrendingUp, ArrowRight } from "lucide-react";

interface SidebarProps {
  trendingArticles: Article[];
}

export function Sidebar({ trendingArticles }: SidebarProps) {
  return (
    <div className="space-y-8 sticky top-24">
      {/* Trending Section */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-4 pb-2 border-b border-gray-100">
          <h3 className="font-bold text-lg text-gray-900 flex items-center">
            <TrendingUp className="w-5 h-5 mr-2 text-red-500" />
            Тренд мэдээ
          </h3>
        </div>
        
        <div className="space-y-4">
          {trendingArticles.slice(0, 5).map((article, index) => (
            <Link key={article.id} href={`/article/${article.slug}`} className="group block">
              <div className="flex items-start space-x-3">
                <span className="text-3xl font-black text-gray-200 group-hover:text-blue-200 transition-colors leading-none -mt-1">
                  {index + 1}
                </span>
                <div>
                  <h4 className="font-semibold text-gray-800 text-sm leading-snug group-hover:text-blue-700 transition-colors">
                    {article.title}
                  </h4>
                  <p className="text-xs text-gray-400 mt-1">
                    {article.views} уншсан
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
        
        <Link href="/trending" className="inline-flex items-center text-xs font-semibold text-blue-600 hover:text-blue-800 mt-4 uppercase">
          Бүгдийг үзэх <ArrowRight className="w-3 h-3 ml-1" />
        </Link>
      </div>

      {/* Ad Placeholder */}
      <div className="bg-gray-100 h-64 rounded-xl flex items-center justify-center text-gray-400 text-sm">
        Reklam Placeholder
      </div>
    </div>
  );
}
