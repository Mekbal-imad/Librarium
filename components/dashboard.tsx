"use client";

import { MetricsCards } from "@/components/metrics-cards";
import { AnalyticsSection } from "@/components/analytics-section";
import { RecentActivityFeed } from "@/components/recent-activity";

export function Dashboard() {
  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Overview</h1>
        <p className="text-muted-foreground mt-1">
          Welcome back! Here&apos;s what&apos;s happening in your library today.
        </p>
      </div>

      <MetricsCards />
      <AnalyticsSection />
      <RecentActivityFeed />
    </div>
  );
}
