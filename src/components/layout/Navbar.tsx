"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X, Search, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { CATEGORIES } from "@/lib/constants";

export function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 w-full bg-white border-b border-gray-100 shadow-sm">
      <div className="container mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="text-2xl font-bold text-blue-900 tracking-tight">
          trendmedee<span className="text-red-600">.mn</span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center space-x-6">
          {CATEGORIES.slice(0, 6).map((category) => (
            <Link
              key={category}
              href={`/category/${category}`}
              className="text-gray-700 hover:text-blue-900 font-medium transition-colors text-sm uppercase tracking-wide"
            >
              {category}
            </Link>
          ))}
          <Link
            href="/category/video"
            className="text-gray-700 hover:text-blue-900 font-medium transition-colors text-sm uppercase tracking-wide"
          >
            Видео
          </Link>
        </div>

        {/* Actions */}
        <div className="flex items-center space-x-4">
          <button className="p-2 text-gray-600 hover:text-blue-900 transition-colors">
            <Search className="w-5 h-5" />
          </button>
          <Link href="/admin" className="hidden md:block p-2 text-gray-600 hover:text-blue-900 transition-colors">
            <User className="w-5 h-5" />
          </Link>
          
          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 text-gray-600 hover:text-blue-900 transition-colors"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 absolute w-full shadow-lg">
          <div className="container mx-auto px-4 py-4 flex flex-col space-y-4">
            {CATEGORIES.map((category) => (
              <Link
                key={category}
                href={`/category/${category}`}
                className="text-gray-800 hover:text-blue-900 font-medium text-lg py-2 border-b border-gray-50 last:border-0"
                onClick={() => setIsMenuOpen(false)}
              >
                {category}
              </Link>
            ))}
             <Link
                href="/admin"
                className="text-gray-800 hover:text-blue-900 font-medium text-lg py-2"
                onClick={() => setIsMenuOpen(false)}
              >
                Admin Panel
              </Link>
          </div>
        </div>
      )}
    </nav>
  );
}
