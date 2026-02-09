import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import { Clock, Eye, Facebook, Twitter, Link as LinkIcon, Share2 } from "lucide-react";
import { Sidebar } from "@/components/home/Sidebar";
import { ReadingProgress } from "@/components/ui/ReadingProgress";
import { getArticleBySlug, getArticlesByCategory, getTrendingArticles } from "@/lib/api";

interface ArticlePageProps {
  params: {
    slug: string;
  };
}

export const revalidate = 60;

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params; // Awaiting params for Next.js 15+ if needed, though usually direct access works in 14. 
  // Wait, in Next.js 15 params are async, but in 14 they are not. The prompt says Next.js App Router.
  // Let's assume standard behavior. In latest canary params might be a promise.
  
  const article = await getArticleBySlug(slug);

  if (!article) {
    notFound();
  }

  // Fetch related and trending in parallel
  const [categoryArticles, trendingArticles] = await Promise.all([
    getArticlesByCategory(article.category),
    getTrendingArticles()
  ]);

  const relatedArticles = categoryArticles
    .filter((a) => a.id !== article.id)
    .slice(0, 3);
  
  return (
    <div className="container mx-auto px-4 md:px-6 py-8">
      <ReadingProgress />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Article Content */}
        <div className="lg:col-span-2">
          {/* Breadcrumb */}
          <div className="text-sm text-gray-500 mb-4">
            <Link href="/" className="hover:text-blue-600">Нүүр</Link>
            <span className="mx-2">/</span>
            <Link href={`/category/${article.category}`} className="hover:text-blue-600 text-blue-600 font-medium">
              {article.category}
            </Link>
          </div>

          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-6 leading-tight">
            {article.title}
          </h1>

          <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-gray-100 pb-6 mb-6">
             <div className="flex items-center mb-4 md:mb-0">
               <div className="relative w-10 h-10 rounded-full overflow-hidden mr-3 bg-gray-200">
                  {/* Avatar Placeholder */}
                  <Image src={`https://placehold.co/100x100?text=${article.author.name.charAt(0)}`} alt={article.author.name} fill />
               </div>
               <div>
                 <p className="font-bold text-gray-900 text-sm">{article.author.name}</p>
                 <div className="flex items-center text-xs text-gray-500">
                   <Clock className="w-3 h-3 mr-1" />
                   {format(new Date(article.publishedAt), "yyyy/MM/dd HH:mm")}
                 </div>
               </div>
             </div>
             
             <div className="flex items-center space-x-3">
               <span className="flex items-center text-gray-500 text-sm mr-4">
                 <Eye className="w-4 h-4 mr-1" /> {article.views}
               </span>
               <button className="p-2 rounded-full bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors">
                 <Facebook className="w-4 h-4" />
               </button>
               <button className="p-2 rounded-full bg-blue-50 text-blue-400 hover:bg-blue-100 transition-colors">
                 <Twitter className="w-4 h-4" />
               </button>
               <button className="p-2 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors">
                 <LinkIcon className="w-4 h-4" />
               </button>
             </div>
          </div>

          <div className="relative w-full aspect-video rounded-xl overflow-hidden mb-8 shadow-sm">
             <Image
               src={article.coverImage}
               alt={article.title}
               fill
               className="object-cover"
               priority
             />
          </div>

          <div className="prose prose-lg prose-blue max-w-none text-gray-800 leading-relaxed mb-12">
             <p className="text-xl font-medium text-gray-600 mb-6 border-l-4 border-blue-600 pl-4 italic">
               {article.excerpt}
             </p>
             <div dangerouslySetInnerHTML={{ __html: article.content }} />
          </div>

          {/* Related Articles */}
          <div className="border-t border-gray-100 pt-8">
             <h3 className="text-xl font-bold mb-6 flex items-center">
               <Share2 className="w-5 h-5 mr-2 text-blue-600" />
               Танд санал болгох
             </h3>
             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
               {relatedArticles.map((related) => (
                 <Link key={related.id} href={`/article/${related.slug}`} className="group">
                    <div className="relative aspect-[3/2] rounded-lg overflow-hidden mb-3">
                      <Image 
                        src={related.coverImage} 
                        alt={related.title} 
                        fill 
                        className="object-cover transition-transform group-hover:scale-105" 
                      />
                    </div>
                    <h4 className="font-bold text-sm text-gray-900 group-hover:text-blue-600 line-clamp-2">
                      {related.title}
                    </h4>
                 </Link>
               ))}
             </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="hidden lg:block lg:col-span-1">
           <Sidebar trendingArticles={trendingArticles} />
        </div>
      </div>
    </div>
  );
}
