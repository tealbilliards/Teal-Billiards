import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";
import MobileNav from "@/components/MobileNav";

interface AppLayoutProps {
  children: React.ReactNode;
  title: string;
}

export default async function AppLayout({ children, title }: AppLayoutProps) {
  const session = await getServerSession(authOptions);
  const adminName = session?.user?.name ?? undefined;

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: "#F7F5EF" }}>
      <Sidebar adminName={adminName} />
      <div className="flex flex-col flex-1 min-w-0">
        <Topbar title={title} adminName={adminName} />
        <main className="flex-1 p-4 md:p-6 pb-20 md:pb-6 overflow-auto">{children}</main>
      </div>
      <MobileNav />
    </div>
  );
}
