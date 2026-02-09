import Link from "next/link";
import Image from "next/image";
import { Clock, TrendingUp } from "lucide-react";
import { Article } from "@/types";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

interface HeroSectionProps {
  articles: Article[];
}

export function HeroSection({ articles }: HeroSectionProps) {
  const mainArticle = articles[0];
  const sideArticles = articles.slice(1, 4);

  if (!mainArticle) return null;

  return (
    <section className="mb-12">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:h-[450px]">
        {/* Main Hero Article */}
        <div className="lg:col-span-2 relative group overflow-hidden rounded-2xl shadow-sm h-[350px] lg:h-full">
          <Link href={`/article/${mainArticle.slug}`} className="block h-full w-full relative">
             <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent z-10" />
            <Image
              src={mainArticle.coverImage}
              alt={mainArticle.title}
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-105"
              priority
            />
            <div className="absolute bottom-0 left-0 p-6 z-20 w-full">
              <span className="inline-block px-4 py-1.5 bg-blue-600 text-white text-xs font-bold uppercase rounded-lg mb-3 shadow-lg">
                {mainArticle.category}
              </span>
              <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-3 leading-tight drop-shadow-sm max-w-3xl">
                {mainArticle.title}
              </h1>
              <div className="flex items-center text-gray-200 text-sm space-x-6">
                 <span className="flex items-center bg-black/30 px-3 py-1 rounded-full backdrop-blur-sm border border-white/10">
                   <Clock className="w-4 h-4 mr-2" />
                   {format(new Date(mainArticle.publishedAt), "yyyy/MM/dd HH:mm")}
                 </span>
                 {mainArticle.isTrending && (
                   <span className="flex items-center text-red-400 font-bold bg-red-500/10 px-3 py-1 rounded-full backdrop-blur-sm border border-red-500/20">
                     <TrendingUp className="w-4 h-4 mr-2" /> Trending
                   </span>
                 )}
              </div>
            </div>
          </Link>
        </div>

        {/* Side Articles */}
        <div className="flex flex-col gap-6 h-full">
          {sideArticles.map((article) => (
            <Link key={article.id} href={`/article/${article.slug}`} className="group block relative flex-1 min-h-[120px] rounded-xl overflow-hidden shadow-sm bg-white">
              <div className="absolute inset-0">
                 <Image
                  src={article.coverImage}
                  alt={article.title}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                 <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
              </div>
              <div className="absolute bottom-0 p-5 z-10 w-full">
                 <span className="inline-block px-2.5 py-1 bg-blue-600/90 backdrop-blur-sm text-white text-[10px] font-bold uppercase rounded mb-2">
                  {article.category}
                </span>
                <h3 className="text-white font-bold text-base lg:text-lg leading-snug line-clamp-2 drop-shadow-sm">
                  {article.title}
                </h3>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
