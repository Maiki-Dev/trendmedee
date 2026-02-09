import Link from "next/link";
import Image from "next/image";
import { Clock, Eye } from "lucide-react";
import { Article } from "@/types";
import { format } from "date-fns";

interface NewsGridProps {
  articles: Article[];
}

export function NewsGrid({ articles }: NewsGridProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
      {articles.map((article) => (
        <Link 
          key={article.id} 
          href={`/article/${article.slug}`}
          className="group bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col h-full border border-gray-100"
        >
          <div className="relative h-48 w-full overflow-hidden">
            <Image
              src={article.coverImage}
              alt={article.title}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
             <div className="absolute top-3 left-3">
               <span className="px-2 py-1 bg-white/90 backdrop-blur text-blue-900 text-xs font-bold uppercase rounded shadow-sm">
                 {article.category}
               </span>
             </div>
          </div>
          <div className="p-5 flex flex-col flex-grow">
            <h3 className="text-lg font-bold text-gray-900 mb-2 leading-snug group-hover:text-blue-700 transition-colors">
              {article.title}
            </h3>
            <p className="text-gray-500 text-sm mb-4 line-clamp-2 flex-grow">
              {article.excerpt}
            </p>
            <div className="flex items-center justify-between text-xs text-gray-400 mt-auto pt-4 border-t border-gray-50">
               <div className="flex items-center">
                 <Clock className="w-3 h-3 mr-1" />
                 {format(new Date(article.publishedAt), "yyyy/MM/dd")}
               </div>
               <div className="flex items-center">
                 <Eye className="w-3 h-3 mr-1" />
                 {article.views}
               </div>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
