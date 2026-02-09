import Link from "next/link";
import { Facebook, Twitter, Instagram, Mail } from "lucide-react";
import { CATEGORIES } from "@/lib/constants";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-900 text-white pt-12 pb-8">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-1">
            <Link href="/" className="text-2xl font-bold text-white tracking-tight mb-4 block">
              trendmedee<span className="text-red-500">.mn</span>
            </Link>
            <p className="text-gray-400 text-sm mb-6 leading-relaxed">
              Монголын болон дэлхий дахинд болж буй үйл явдлын мэдээллийг цаг алдалгүй, үнэн бодитоор хүргэх мэдээллийн сайт.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                <Twitter className="w-5 h-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="mailto:info@trendmedee.mn" className="text-gray-400 hover:text-white transition-colors">
                <Mail className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Categories */}
          <div className="col-span-1 md:col-span-2">
            <h3 className="text-lg font-semibold mb-4 text-gray-200">Цэс</h3>
            <div className="grid grid-cols-2 gap-4">
              {CATEGORIES.map((category) => (
                <Link 
                  key={category} 
                  href={`/category/${category}`}
                  className="text-gray-400 hover:text-white text-sm transition-colors"
                >
                  {category}
                </Link>
              ))}
            </div>
          </div>

          {/* Contact / Links */}
          <div className="col-span-1">
             <h3 className="text-lg font-semibold mb-4 text-gray-200">Холбоо барих</h3>
             <ul className="space-y-2 text-sm text-gray-400">
               <li>Улаанбаатар хот, Сүхбаатар дүүрэг</li>
               <li>Утас: +976 9911-XXXX</li>
               <li>И-мэйл: info@trendmedee.mn</li>
             </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center text-sm text-gray-500">
          <p>&copy; {currentYear} TrendMedee.mn. Бүх эрх хуулиар хамгаалагдсан.</p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <Link href="/privacy" className="hover:text-gray-300">Нууцлалын бодлого</Link>
            <Link href="/terms" className="hover:text-gray-300">Үйлчилгээний нөхцөл</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
