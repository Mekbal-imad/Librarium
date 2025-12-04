"use client";

import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  BookOpen,
  Clock,
  Calendar,
  AlertCircle,
  CheckCircle,
  BookMarked,
  Loader2,
} from "lucide-react";
import Link from "next/link";
import {
  transactionsApi,
  reservationsApi,
  type Transaction,
  type Reservation,
} from "@/lib/api";
import { useSession } from "@/components/session-provider";

export default function UserDashboardPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const session = useSession();

  useEffect(() => {
    const fetchUserData = async () => {
      if (!session?.user?.id) return;

      try {
        const [txResponse, resResponse] = await Promise.all([
          transactionsApi.getAll({ userId: session.user.id, limit: 10 }),
          reservationsApi.getAll({ userId: session.user.id, limit: 10 }),
        ]);
        setTransactions(txResponse.data);
        setReservations(resResponse.data);
      } catch (error) {
        console.error("Error fetching user data:", error);
      } finally {
        setLoading(false);
      }
    };

    if (session?.user?.id) {
      fetchUserData();
    } else {
      setLoading(false);
    }
  }, [session?.user?.id]);

  const activeLoans = transactions.filter((t) => t.status === "active");
  const overdueLoans = activeLoans.filter(
    (t) => new Date(t.dueDate) < new Date()
  );
  const pendingReservations = reservations.filter(
    (r) => r.status === "pending"
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        <span className="ml-2 text-muted-foreground">
          Loading your dashboard...
        </span>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground">
          Welcome back, {session?.user?.name || "User"}!
        </h1>
        <p className="text-muted-foreground mt-1">
          Here&apos;s an overview of your library activity.
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              Currently Borrowed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{activeLoans.length}</p>
            <p className="text-sm text-muted-foreground">books</p>
          </CardContent>
        </Card>
        <Card
          className={overdueLoans.length > 0 ? "border-destructive/50" : ""}
        >
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <AlertCircle
                className={`w-4 h-4 ${
                  overdueLoans.length > 0 ? "text-destructive" : ""
                }`}
              />
              Overdue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p
              className={`text-2xl font-bold ${
                overdueLoans.length > 0 ? "text-destructive" : ""
              }`}
            >
              {overdueLoans.length}
            </p>
            <p className="text-sm text-muted-foreground">books</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <BookMarked className="w-4 h-4" />
              Reservations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{pendingReservations.length}</p>
            <p className="text-sm text-muted-foreground">pending</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <CheckCircle className="w-4 h-4" />
              Total Borrowed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{transactions.length}</p>
            <p className="text-sm text-muted-foreground">all time</p>
          </CardContent>
        </Card>
      </div>

      {/* Overdue Alert */}
      {overdueLoans.length > 0 && (
        <Card className="border-destructive/50 bg-destructive/5">
          <CardHeader>
            <CardTitle className="text-destructive flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              Overdue Books
            </CardTitle>
            <CardDescription>
              Please return these books as soon as possible to avoid additional
              fines.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {overdueLoans.map((loan) => (
                <div
                  key={loan.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-background border"
                >
                  <div>
                    <p className="font-medium">{loan.item.resource.title}</p>
                    <p className="text-sm text-muted-foreground">
                      Due: {new Date(loan.dueDate).toLocaleDateString()}
                    </p>
                  </div>
                  <Badge variant="destructive">
                    {Math.ceil(
                      (new Date().getTime() -
                        new Date(loan.dueDate).getTime()) /
                        (1000 * 60 * 60 * 24)
                    )}{" "}
                    days overdue
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Current Loans */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="w-5 h-5" />
            Current Loans
          </CardTitle>
          <CardDescription>Books you currently have borrowed</CardDescription>
        </CardHeader>
        <CardContent>
          {activeLoans.length > 0 ? (
            <div className="space-y-3">
              {activeLoans.map((loan) => {
                const dueDate = new Date(loan.dueDate);
                const isOverdue = dueDate < new Date();
                const daysUntilDue = Math.ceil(
                  (dueDate.getTime() - new Date().getTime()) /
                    (1000 * 60 * 60 * 24)
                );

                return (
                  <div
                    key={loan.id}
                    className="flex items-center justify-between p-4 rounded-lg border"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-16 bg-muted rounded flex items-center justify-center">
                        <BookOpen className="w-6 h-6 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="font-medium">
                          {loan.item.resource.title}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {loan.item.resource.authors
                            ?.map((a) => a.name)
                            .join(", ") || "Unknown Author"}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <Clock className="w-3 h-3 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground">
                            Borrowed:{" "}
                            {new Date(loan.borrowDate).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge
                        variant={
                          isOverdue
                            ? "destructive"
                            : daysUntilDue <= 3
                            ? "outline"
                            : "secondary"
                        }
                      >
                        {isOverdue
                          ? `${Math.abs(daysUntilDue)} days overdue`
                          : `Due in ${daysUntilDue} days`}
                      </Badge>
                      <p className="text-xs text-muted-foreground mt-1">
                        <Calendar className="w-3 h-3 inline mr-1" />
                        {dueDate.toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8">
              <BookOpen className="w-12 h-12 mx-auto text-muted-foreground mb-2" />
              <p className="text-muted-foreground">
                You don&apos;t have any books borrowed at the moment.
              </p>
              <Link href="/dashboard/books">
                <Button variant="link">Browse the catalog</Button>
              </Link>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Reservations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookMarked className="w-5 h-5" />
            Your Reservations
          </CardTitle>
          <CardDescription>Books you have reserved</CardDescription>
        </CardHeader>
        <CardContent>
          {reservations.length > 0 ? (
            <div className="space-y-3">
              {reservations.map((reservation) => (
                <div
                  key={reservation.id}
                  className="flex items-center justify-between p-4 rounded-lg border"
                >
                  <div>
                    <p className="font-medium">
                      {reservation.resource?.title || "Book"}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Requested:{" "}
                      {new Date(reservation.requestDate).toLocaleDateString()}
                    </p>
                  </div>
                  <Badge
                    variant={
                      reservation.status === "pending"
                        ? "outline"
                        : reservation.status === "fulfilled"
                        ? "default"
                        : "secondary"
                    }
                  >
                    {reservation.status}
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <BookMarked className="w-12 h-12 mx-auto text-muted-foreground mb-2" />
              <p className="text-muted-foreground">
                You don&apos;t have any reservations.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
