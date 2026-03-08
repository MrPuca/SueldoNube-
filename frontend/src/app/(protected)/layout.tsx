import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Navbar from "@/components/Navbar";

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) redirect("/login");

    return (
        <div>
            <Navbar />
            <main
                style={{
                    maxWidth: 1100,
                    margin: "0 auto",
                    padding: "32px 24px",
                }}
            >
                {children}
            </main>
        </div>
    );
}
