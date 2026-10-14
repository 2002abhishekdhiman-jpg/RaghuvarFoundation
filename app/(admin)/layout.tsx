/** Admin routes render standalone (no public navbar/footer). */
import AdminProviders from "@/components/admin/AdminProviders";
import { AuthProvider } from "@/components/admin/AuthProvider";

export default function AdminGroupLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminProviders>
      <AuthProvider>{children}</AuthProvider>
    </AdminProviders>
  );
}
