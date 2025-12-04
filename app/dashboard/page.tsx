"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/components/session-provider";
import { Loader2 } from "lucide-react";

export default function DashboardPage() {
  const router = useRouter();
  const session = useSession();

  useEffect(() => {
    if (!session?.user) {
      router.push("/auth/login");
      return;
    }

    // Debug: Log session to console
    console.log("Session data:", session);
    console.log("User role:", (session.user as { role?: string })?.role);

    // Redirect based on user role
    const userRole = (session.user as { role?: string })?.role || "user";
    console.log("Detected role:", userRole);
    
    if (userRole === "admin") {
      router.push("/dashboard/admin");
    } else {
      router.push("/dashboard/user");
    }
  }, [session, router]);

  return (
    <div className="flex items-center justify-center h-full">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        <p className="text-muted-foreground">Loading dashboard...</p>
      </div>
    </div>
  );
}
