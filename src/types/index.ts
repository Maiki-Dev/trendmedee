export type Category = 
  | "Мэдээ" 
  | "Тренд" 
  | "Нийгэм" 
  | "Улс төр" 
  | "Эдийн засаг" 
  | "Технологи" 
  | "Соёл" 
  | "Видео";

export interface Author {
  id: string;
  name: string;
  avatar: string;
}

export interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string; // HTML or Markdown
  coverImage: string;
  category: Category;
  author: Author;
  publishedAt: string;
  views: number;
  isTrending?: boolean;
  isBreaking?: boolean;
  isFeatured?: boolean;
}
