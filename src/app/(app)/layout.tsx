import { redirect } from "next/navigation";
import { BottomNav } from "@/components/BottomNav";
import { getSession } from "@/lib/session";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session) redirect("/dang-nhap");

  return (
    <div className="min-h-screen bg-[#111]">
      <div className="mx-auto min-h-screen max-w-lg bg-[#f4f5f7]">
        {children}
        <BottomNav />
      </div>
    </div>
  );
}
