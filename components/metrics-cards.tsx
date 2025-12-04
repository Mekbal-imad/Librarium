"use client";

import type React from "react";
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowUp, ArrowDown, TrendingUp, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { dashboardApi, type DashboardStats } from "@/lib/api";

interface MetricCardProps {
  title: string;
  value: string | number;
  trend?: {
    value: number;
    direction: "up" | "down";
    label: string;
  };
  icon?: React.ReactNode;
  accentColor?: string;
  loading?: boolean;
}

function MetricCard({
  title,
  value,
  trend,
  icon,
  accentColor = "chart-1",
  loading,
}: MetricCardProps) {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        {icon && <div className={`text-${accentColor}`}>{icon}</div>}
      </CardHeader>
      <CardContent>
        <div className="flex items-end justify-between">
          <div>
            {loading ? (
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            ) : (
              <>
                <div className="text-2xl font-bold text-foreground">
                  {value}
                </div>
                {trend && (
                  <div className="flex items-center gap-1 mt-2">
                    {trend.direction === "up" ? (
                      <ArrowUp className="w-4 h-4 text-green-500" />
                    ) : (
                      <ArrowDown className="w-4 h-4 text-red-500" />
                    )}
                    <span
                      className={`text-xs font-medium ${
                        trend.direction === "up"
                          ? "text-green-500"
                          : "text-red-500"
                      }`}
                    >
                      {trend.value}% {trend.label}
                    </span>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function MetricsCards() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await dashboardApi.getStats();
        setStats(data);
      } catch (error) {
        console.error("Error fetching dashboard stats:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <MetricCard
        title="Total Books"
        value={stats?.statistics.resources.total.toLocaleString() ?? 0}
        icon={<TrendingUp className="w-5 h-5" />}
        loading={loading}
      />
      <MetricCard
        title="Available Now"
        value={stats?.statistics.items.available.toLocaleString() ?? 0}
        loading={loading}
      />
      <MetricCard
        title="Active Borrowers"
        value={stats?.statistics.transactions.active.toLocaleString() ?? 0}
        loading={loading}
      />
      <MetricCard
        title="Overdue Items"
        value={stats?.statistics.transactions.overdue ?? 0}
        icon={
          (stats?.statistics.transactions.overdue ?? 0) > 0 ? (
            <Badge variant="destructive" className="ml-auto">
              !
            </Badge>
          ) : undefined
        }
        loading={loading}
      />
      <MetricCard
        title="Pending Reservations"
        value={stats?.statistics.reservations.pending ?? 0}
        loading={loading}
      />
      <MetricCard
        title="Unpaid Fines"
        value={stats?.statistics.fines.unpaid ?? 0}
        loading={loading}
      />
    </div>
  );
}
