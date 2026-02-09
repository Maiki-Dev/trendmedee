"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, FileText, Settings, LogOut, PlusCircle, User, ChevronRight, Newspaper, MoreVertical } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

interface AdminSidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export function AdminSidebar({ isOpen = false, onClose }: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<{ email?: string; user_metadata?: { full_name?: string; avatar_url?: string } } | null>(null);

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
    };
    getUser();
  }, []);

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast.error("Гарахад алдаа гарлаа");
    } else {
      toast.success("Амжилттай гарлаа");
      router.push("/login");
    }
  };

  const isActive = (path: string) => pathname === path;

  return (
    <>
      {/* Mobile Overlay */}
      <div 
        className={`fixed inset-0 bg-black/50 z-40 lg:hidden transition-opacity duration-300 ${
          isOpen ? "opacity-100 visible" : "opacity-0 invisible"
        }`}
        onClick={onClose}
      />

      {/* Sidebar */}
      <aside 
        className={`w-[280px] bg-white border-r border-gray-200 h-screen fixed left-0 top-0 flex flex-col z-50 transition-transform duration-300 lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand Header */}
        <div className="h-20 flex items-center justify-between px-6 border-b border-gray-100">
          <Link href="/admin" className="flex items-center gap-3 group">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200 transition-transform group-hover:scale-105 duration-200">
              <Newspaper className="text-white w-6 h-6" />
            </div>
            <div className="flex flex-col">
              <h2 className="text-xl font-bold tracking-tight text-gray-900 leading-none">
                Trend<span className="text-indigo-600">Medee</span>
              </h2>
              <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mt-1">
                Admin Panel
              </span>
            </div>
          </Link>
          {/* Close button for mobile */}
          <button 
            onClick={onClose}
            className="lg:hidden p-2 text-gray-500 hover:bg-gray-100 rounded-lg"
          >
            <ChevronRight className="w-5 h-5 rotate-180" />
          </button>
        </div>
      
      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-8 overflow-y-auto">
        {/* Main Section */}
        <div>
          <h3 className="px-4 text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">
            Үндсэн цэс
          </h3>
          <div className="space-y-1">
            <Link 
              href="/admin" 
              onClick={onClose}
              className={`flex items-center px-4 py-3 rounded-xl transition-all duration-200 font-medium group ${
                isActive('/admin') 
                  ? 'bg-indigo-50 text-indigo-700 shadow-sm' 
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <LayoutDashboard className={`w-5 h-5 mr-3 transition-colors ${isActive('/admin') ? 'text-indigo-600' : 'text-gray-400 group-hover:text-gray-600'}`} />
              Хяналтын самбар
            </Link>
            
            <Link 
              href="/admin/articles" 
              onClick={onClose}
              className={`flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 font-medium group ${
                isActive('/admin/articles') 
                  ? 'bg-indigo-50 text-indigo-700 shadow-sm' 
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <div className="flex items-center">
                <FileText className={`w-5 h-5 mr-3 transition-colors ${isActive('/admin/articles') ? 'text-indigo-600' : 'text-gray-400 group-hover:text-gray-600'}`} />
                Мэдээ
              </div>
              {isActive('/admin/articles') && <div className="w-1.5 h-1.5 rounded-full bg-indigo-600" />}
            </Link>

            <Link 
              href="/admin/articles/new" 
              onClick={onClose}
              className={`flex items-center px-4 py-3 rounded-xl transition-all duration-200 font-medium group ${
                isActive('/admin/articles/new') 
                  ? 'bg-indigo-50 text-indigo-700 shadow-sm' 
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <PlusCircle className={`w-5 h-5 mr-3 transition-colors ${isActive('/admin/articles/new') ? 'text-indigo-600' : 'text-gray-400 group-hover:text-gray-600'}`} />
              Шинэ мэдээ
            </Link>
          </div>
        </div>

        {/* Settings Section */}
        <div>
          <h3 className="px-4 text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">
            Систем
          </h3>
          <div className="space-y-1">
            <Link 
              href="/admin/settings" 
              onClick={onClose}
              className={`flex items-center px-4 py-3 rounded-xl transition-all duration-200 font-medium group ${
                isActive('/admin/settings') 
                  ? 'bg-indigo-50 text-indigo-700 shadow-sm' 
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <Settings className={`w-5 h-5 mr-3 transition-colors ${isActive('/admin/settings') ? 'text-indigo-600' : 'text-gray-400 group-hover:text-gray-600'}`} />
              Тохиргоо
            </Link>
          </div>
        </div>
      </nav>

      {/* Footer / Profile */}
      <div className="p-4 border-t border-gray-100 bg-gray-50/50">
        <div className="relative group">
          <button className="flex items-center w-full gap-3 p-3 rounded-xl hover:bg-white hover:shadow-md hover:border-gray-100 border border-transparent transition-all duration-200 text-left">
            <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center shrink-0 border-2 border-white shadow-sm overflow-hidden">
              {user?.user_metadata?.avatar_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img 
                  src={user.user_metadata.avatar_url} 
                  alt="Avatar" 
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-indigo-600 font-bold text-sm">
                  {user?.email?.[0]?.toUpperCase() || "A"}
                </span>
              )}
            </div>
            
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">
                {user?.user_metadata?.full_name || "Admin User"}
              </p>
              <p className="text-xs text-gray-500 truncate">
                {user?.email || "admin@example.com"}
              </p>
            </div>
            
            <MoreVertical className="w-4 h-4 text-gray-400" />
          </button>

          {/* Hover Menu for Logout (simplified for now as just a button below, but visually connected) */}
          <div className="mt-2">
            <button 
              onClick={handleLogout}
              className="flex items-center w-full px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Гарах
            </button>
          </div>
        </div>
      </div>
    </aside>
    </>
  );
}
