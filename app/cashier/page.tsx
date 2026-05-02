import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import AppLayout from "@/components/AppLayout";
import CashierView from "@/components/CashierView";

export default async function CashierPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  return (
    <AppLayout title="Cashier">
      <CashierView />
    </AppLayout>
  );
}
