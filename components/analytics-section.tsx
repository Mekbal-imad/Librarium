"use client";

import { useState, useEffect, useMemo } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { Loader2 } from "lucide-react";
import {
  dashboardApi,
  type DashboardStats,
  genresApi,
  type Genre,
} from "@/lib/api";

export function AnalyticsSection() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [statsData, genresData] = await Promise.all([
          dashboardApi.getStats(),
          genresApi.getAll({ limit: 10 }),
        ]);
        setStats(statsData);
        setGenres(genresData);
      } catch (error) {
        console.error("Error fetching analytics:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Generate borrowing trends from transactions
  const borrowingData = useMemo(() => {
    if (!stats?.allTransactions) return [];

    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const dayStats: { [key: string]: { borrowals: number; returns: number } } =
      {};

    // Initialize all days
    dayNames.forEach((day) => {
      dayStats[day] = { borrowals: 0, returns: 0 };
    });

    // Count transactions by day
    stats.allTransactions.forEach((tx) => {
      const borrowDay = dayNames[new Date(tx.borrowDate).getDay()];
      dayStats[borrowDay].borrowals++;

      if (tx.returnDate) {
        const returnDay = dayNames[new Date(tx.returnDate).getDay()];
        dayStats[returnDay].returns++;
      }
    });

    return dayNames
      .slice(1)
      .concat(dayNames[0])
      .map((day) => ({
        date: day,
        borrowals: dayStats[day].borrowals,
        returns: dayStats[day].returns,
      }));
  }, [stats]);

  // Generate genre data from real genres
  const genreData = useMemo(() => {
    const colors = [
      "hsl(var(--chart-1))",
      "hsl(var(--chart-2))",
      "hsl(var(--chart-3))",
      "hsl(var(--chart-4))",
      "hsl(var(--chart-5))",
    ];

    return genres.slice(0, 5).map((genre, index) => ({
      name: genre.name,
      value: genre._count?.resources || 0,
      fill: colors[index % colors.length],
    }));
  }, [genres]);

  // Generate member activity data
  const memberActivityData = useMemo(() => {
    if (!stats) return [];

    const activeCount = stats.statistics.users.active || 0;
    const totalCount = stats.statistics.users.total || 0;
    const inactiveCount = totalCount - activeCount;

    return [
      { category: "Active", count: activeCount, fill: "hsl(var(--chart-1))" },
      {
        category: "Inactive",
        count: Math.max(0, inactiveCount),
        fill: "hsl(var(--chart-2))",
      },
    ];
  }, [stats]);

  // Generate peak hours data from transactions
  const peakHoursData = useMemo(() => {
    if (!stats?.allTransactions) return [];

    const hours = ["08:00", "10:00", "12:00", "14:00", "16:00", "18:00"];
    const dayNames = [
      "sunday",
      "monday",
      "tuesday",
      "wednesday",
      "thursday",
      "friday",
      "saturday",
    ];

    // Initialize hour stats
    const hourStats: { [hour: string]: { [day: string]: number } } = {};
    hours.forEach((hour) => {
      hourStats[hour] = {};
      dayNames.forEach((day) => {
        hourStats[hour][day] = 0;
      });
    });

    // Process transactions
    stats.allTransactions.forEach((tx) => {
      const date = new Date(tx.borrowDate);
      const hour = date.getHours();
      const day = dayNames[date.getDay()];

      // Map to closest hour slot
      let hourSlot = "08:00";
      if (hour >= 17) hourSlot = "18:00";
      else if (hour >= 15) hourSlot = "16:00";
      else if (hour >= 13) hourSlot = "14:00";
      else if (hour >= 11) hourSlot = "12:00";
      else if (hour >= 9) hourSlot = "10:00";

      hourStats[hourSlot][day]++;
    });

    return hours.map((hour) => ({
      hour,
      monday: hourStats[hour].monday,
      tuesday: hourStats[hour].tuesday,
      wednesday: hourStats[hour].wednesday,
      thursday: hourStats[hour].thursday,
      friday: hourStats[hour].friday,
    }));
  }, [stats]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        <span className="ml-2 text-muted-foreground">Loading analytics...</span>
      </div>
    );
  }
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Borrowing Trends */}
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Borrowing Trends</CardTitle>
          <CardDescription>Weekly circulation patterns</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={borrowingData}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="hsl(var(--border))"
              />
              <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" />
              <YAxis stroke="hsl(var(--muted-foreground))" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="borrowals"
                stroke="hsl(var(--chart-1))"
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="returns"
                stroke="hsl(var(--chart-2))"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Popular Genres */}
      <Card>
        <CardHeader>
          <CardTitle>Popular Genres</CardTitle>
          <CardDescription>Most borrowed categories</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={genreData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name} (${value})`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {genreData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Member Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Member Activity</CardTitle>
          <CardDescription>Active vs inactive members</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={memberActivityData}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="hsl(var(--border))"
              />
              <XAxis dataKey="category" stroke="hsl(var(--muted-foreground))" />
              <YAxis stroke="hsl(var(--muted-foreground))" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                }}
              />
              <Bar dataKey="count" fill="hsl(var(--chart-1))">
                {memberActivityData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Peak Hours */}
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Peak Hours</CardTitle>
          <CardDescription>
            Busiest borrowing times throughout the week
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={peakHoursData}
              margin={{ top: 20, right: 30, left: 0, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="hsl(var(--border))"
              />
              <XAxis dataKey="hour" stroke="hsl(var(--muted-foreground))" />
              <YAxis stroke="hsl(var(--muted-foreground))" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                }}
              />
              <Legend />
              <Bar dataKey="monday" stackId="a" fill="hsl(var(--chart-1))" />
              <Bar dataKey="tuesday" stackId="a" fill="hsl(var(--chart-2))" />
              <Bar dataKey="wednesday" stackId="a" fill="hsl(var(--chart-3))" />
              <Bar dataKey="thursday" stackId="a" fill="hsl(var(--chart-4))" />
              <Bar dataKey="friday" stackId="a" fill="hsl(var(--chart-5))" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
