"use client";

import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  BookOpen,
  Calendar,
  AlertCircle,
  CheckCircle,
  Loader2,
  History,
} from "lucide-react";
import { transactionsApi, type Transaction } from "@/lib/api";
import { useSession } from "@/components/session-provider";
import { toast } from "sonner";

export default function MyLoansPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const session = useSession();

  useEffect(() => {
    const fetchLoans = async () => {
      if (!session?.user?.id) return;

      try {
        setLoading(true);
        const response = await transactionsApi.getAll({
          userId: session.user.id,
          limit: 50,
        });
        setTransactions(response.data);
      } catch (error) {
        console.error("Error fetching loans:", error);
        toast.error("Failed to load your loans");
      } finally {
        setLoading(false);
      }
    };

    if (session?.user?.id) {
      fetchLoans();
    }
  }, [session?.user?.id]);

  const activeLoans = transactions.filter(
    (t) => t.status === "active" || t.status === "overdue"
  );
  const returnedLoans = transactions.filter((t) => t.status === "returned");
  const overdueLoans = transactions.filter((t) => t.status === "overdue");

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        <span className="ml-2 text-muted-foreground">
          Loading your loans...
        </span>
      </div>
    );
  }

  const renderLoanCard = (loan: Transaction) => {
    const dueDate = new Date(loan.dueDate);
    const isOverdue = loan.status === "active" && dueDate < new Date();
    const daysUntilDue = Math.ceil(
      (dueDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
    );

    return (
      <div
        key={loan.id}
        className={`flex items-center justify-between p-4 rounded-lg border ${
          isOverdue ? "border-destructive/50 bg-destructive/5" : ""
        }`}
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-16 bg-muted rounded flex items-center justify-center">
            <BookOpen className="w-6 h-6 text-muted-foreground" />
          </div>
          <div>
            <p className="font-medium">{loan.item.resource.title}</p>
            <p className="text-sm text-muted-foreground">
              {loan.item.resource.authors?.map((a) => a.name).join(", ") ||
                "Unknown Author"}
            </p>
            <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                Borrowed: {new Date(loan.borrowDate).toLocaleDateString()}
              </span>
              {loan.returnDate && (
                <span className="flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" />
                  Returned: {new Date(loan.returnDate).toLocaleDateString()}
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="text-right">
          {loan.status === "active" ? (
            <>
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
                Due: {dueDate.toLocaleDateString()}
              </p>
            </>
          ) : (
            <Badge variant="default">Returned</Badge>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">My Loans</h1>
        <p className="text-muted-foreground mt-1">
          View and manage your borrowed books
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              Currently Borrowed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{activeLoans.length}</p>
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
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <History className="w-4 h-4" />
              Total Borrowed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{transactions.length}</p>
          </CardContent>
        </Card>
      </div>

      {/* Loans Tabs */}
      <Tabs defaultValue="active" className="space-y-4">
        <TabsList>
          <TabsTrigger value="active" className="gap-2">
            <BookOpen className="w-4 h-4" />
            Active ({activeLoans.length})
          </TabsTrigger>
          <TabsTrigger value="history" className="gap-2">
            <History className="w-4 h-4" />
            History ({returnedLoans.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active">
          <Card>
            <CardHeader>
              <CardTitle>Active Loans</CardTitle>
              <CardDescription>
                Books you currently have borrowed
              </CardDescription>
            </CardHeader>
            <CardContent>
              {activeLoans.length > 0 ? (
                <div className="space-y-3">
                  {activeLoans.map(renderLoanCard)}
                </div>
              ) : (
                <div className="text-center py-8">
                  <BookOpen className="w-12 h-12 mx-auto text-muted-foreground mb-2" />
                  <p className="text-muted-foreground">
                    You don&apos;t have any active loans
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history">
          <Card>
            <CardHeader>
              <CardTitle>Borrowing History</CardTitle>
              <CardDescription>
                Books you have borrowed in the past
              </CardDescription>
            </CardHeader>
            <CardContent>
              {returnedLoans.length > 0 ? (
                <div className="space-y-3">
                  {returnedLoans.map(renderLoanCard)}
                </div>
              ) : (
                <div className="text-center py-8">
                  <History className="w-12 h-12 mx-auto text-muted-foreground mb-2" />
                  <p className="text-muted-foreground">
                    No borrowing history yet
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
