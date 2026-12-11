import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import AdminNav from '@/components/admin/AdminNav';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect('/admin/login');

  return (
    <div className="adm-shell">
      <AdminNav email={session.email} />
      <main className="adm-main">{children}</main>
    </div>
  );
}
