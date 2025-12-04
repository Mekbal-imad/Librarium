"use client";

import { useEffect, useState } from "react";
import { MetricsCards } from "@/components/metrics-cards";
import { AnalyticsSection } from "@/components/analytics-section";
import { RecentActivityFeed } from "@/components/recent-activity";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Users,
  BookOpen,
  AlertTriangle,
  TrendingUp,
  ArrowRight,
  Clock,
  Loader2,
} from "lucide-react";
import Link from "next/link";
import { dashboardApi, type DashboardStats } from "@/lib/api";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await dashboardApi.getStats();
        setStats(data);
      } catch (error) {
        console.error("Error fetching stats:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        <span className="ml-2 text-muted-foreground">Loading dashboard...</span>
      </div>
    );
  }

  const overdueCount = stats?.statistics.transactions.overdue || 0;
  const pendingReservations = stats?.statistics.reservations.pending || 0;

  return (
    <div className="p-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            Admin Dashboard
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage your library system and monitor activities.
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/dashboard/books?action=add">
            <Button>
              <BookOpen className="w-4 h-4 mr-2" />
              Add Book
            </Button>
          </Link>
          <Link href="/dashboard/members?action=add">
            <Button variant="outline">
              <Users className="w-4 h-4 mr-2" />
              Add Member
            </Button>
          </Link>
        </div>
      </div>

      {/* Alert Cards */}
      {(overdueCount > 0 || pendingReservations > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {overdueCount > 0 && (
            <Card className="border-destructive/50 bg-destructive/5">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2 text-destructive">
                  <AlertTriangle className="w-4 h-4" />
                  Overdue Items Alert
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-destructive">
                  {overdueCount}
                </p>
                <p className="text-sm text-muted-foreground">
                  items are currently overdue
                </p>
                <Link href="/dashboard/members?tab=circulation">
                  <Button
                    variant="link"
                    className="p-0 h-auto mt-2 text-destructive"
                  >
                    View overdue items <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}
          {pendingReservations > 0 && (
            <Card className="border-yellow-500/50 bg-yellow-500/5">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2 text-yellow-600">
                  <Clock className="w-4 h-4" />
                  Pending Reservations
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-yellow-600">
                  {pendingReservations}
                </p>
                <p className="text-sm text-muted-foreground">
                  reservations waiting to be processed
                </p>
                <Link href="/dashboard/members?tab=requests">
                  <Button
                    variant="link"
                    className="p-0 h-auto mt-2 text-yellow-600"
                  >
                    Process reservations <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      <MetricsCards />

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Collection Growth
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {stats?.statistics.resources.total || 0}
            </p>
            <p className="text-sm text-muted-foreground">
              total resources in library
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Users className="w-4 h-4" />
              Active Members
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {stats?.statistics.users.active || 0}
            </p>
            <p className="text-sm text-muted-foreground">
              of {stats?.statistics.users.total || 0} total members
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              Circulation Today
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {stats?.statistics.transactions.active || 0}
            </p>
            <p className="text-sm text-muted-foreground">active transactions</p>
          </CardContent>
        </Card>
      </div>

      <AnalyticsSection />
      <RecentActivityFeed />
    </div>
  );
}
