import { getArticles } from "@/lib/api";
import { DashboardClient } from "@/components/admin/DashboardClient";

export const revalidate = 0; // Disable static cache for admin dashboard

export default async function AdminDashboard() {
  const articles = await getArticles();
  
  return <DashboardClient initialArticles={articles} />;
}
