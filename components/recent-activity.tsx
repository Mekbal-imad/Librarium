"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, RotateCcw, AlertCircle, Loader2 } from "lucide-react";
import { dashboardApi, type Transaction } from "@/lib/api";

interface ActivityItem {
  id: string;
  type: "borrowed" | "returned" | "overdue";
  member: string;
  book: string;
  timestamp: string;
}

function ActivityBadge({
  type,
}: {
  type: "borrowed" | "returned" | "overdue";
}) {
  const config = {
    borrowed: { label: "Borrowed", color: "bg-blue-500/10 text-blue-600" },
    returned: { label: "Returned", color: "bg-green-500/10 text-green-600" },
    overdue: { label: "Overdue", color: "bg-red-500/10 text-red-600" },
  };

  return (
    <Badge variant="secondary" className={config[type].color}>
      {config[type].label}
    </Badge>
  );
}

function ActivityIcon({ type }: { type: "borrowed" | "returned" | "overdue" }) {
  const config = {
    borrowed: <RotateCcw className="w-4 h-4 text-blue-500" />,
    returned: <CheckCircle className="w-4 h-4 text-green-500" />,
    overdue: <AlertCircle className="w-4 h-4 text-red-500" />,
  };

  return config[type];
}

function formatTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) return "Just now";
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} mins ago`;
  if (diffInSeconds < 86400)
    return `${Math.floor(diffInSeconds / 3600)} hours ago`;
  if (diffInSeconds < 604800)
    return `${Math.floor(diffInSeconds / 86400)} days ago`;
  return date.toLocaleDateString();
}

function transformTransaction(transaction: Transaction): ActivityItem {
  const now = new Date();
  const dueDate = new Date(transaction.dueDate);

  let type: "borrowed" | "returned" | "overdue" = "borrowed";
  if (transaction.returnDate) {
    type = "returned";
  } else if (dueDate < now) {
    type = "overdue";
  }

  return {
    id: transaction.id,
    type,
    member: transaction.user.name,
    book: transaction.item.resource.title,
    timestamp: formatTimeAgo(transaction.returnDate || transaction.borrowDate),
  };
}

export function RecentActivityFeed() {
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        const data = await dashboardApi.getStats();
        const transformedActivities =
          data.recentTransactions.map(transformTransaction);
        setActivities(transformedActivities);
      } catch (error) {
        console.error("Error fetching recent activities:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchActivities();
  }, []);

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>Latest library transactions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
        <CardDescription>Latest library transactions</CardDescription>
      </CardHeader>
      <CardContent>
        {activities.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">
            No recent activity
          </p>
        ) : (
          <div className="space-y-4">
            {activities.map((activity) => (
              <div
                key={activity.id}
                className="flex items-start justify-between gap-4 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
              >
                <div className="flex items-start gap-3 flex-1">
                  <div className="mt-1">
                    <ActivityIcon type={activity.type} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground">
                      {activity.member}{" "}
                      <span className="font-normal text-muted-foreground">
                        {activity.type === "borrowed"
                          ? "borrowed"
                          : activity.type === "returned"
                          ? "returned"
                          : "overdue on"}
                      </span>{" "}
                      <span className="font-medium text-foreground">
                        {activity.book}
                      </span>
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {activity.timestamp}
                    </p>
                  </div>
                </div>
                <ActivityBadge type={activity.type} />
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
