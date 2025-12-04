"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { BookOpen, AlertCircle, Loader2 } from "lucide-react";
import { usersApi, type MemberDetails, type Transaction } from "@/lib/api";

interface Member {
  id: string;
  name: string;
  studentId: string;
  email: string;
  role: string;
  booksBorrowed: number;
  fines: number;
  status: string;
  joinDate: string;
}

interface BorrowingRecord {
  title: string;
  author: string;
  borrowDate: string;
  dueDate: string;
  status: string;
}

export function MemberDetailsDialog({
  member,
  onClose,
}: {
  member: Member;
  onClose: () => void;
}) {
  const [borrowingHistory, setBorrowingHistory] = useState<BorrowingRecord[]>(
    []
  );
  const [loading, setLoading] = useState(true);
  const [totalFines, setTotalFines] = useState(member.fines);

  useEffect(() => {
    const fetchMemberDetails = async () => {
      try {
        setLoading(true);
        const details: MemberDetails = await usersApi.getById(member.id);

        // Transform transactions to borrowing history
        const history = details.transactions.map((t: Transaction) => ({
          title: t.item.resource.title,
          author:
            t.item.resource.authors?.map((a) => a.name).join(", ") || "Unknown",
          borrowDate: new Date(t.borrowDate).toISOString().split("T")[0],
          dueDate: new Date(t.dueDate).toISOString().split("T")[0],
          status: t.status,
        }));

        setBorrowingHistory(history);

        // Calculate total unpaid fines
        const unpaidFines = details.fines
          .filter((f) => !f.paid)
          .reduce((sum, f) => sum + f.amount, 0);
        setTotalFines(unpaidFines);
      } catch (error) {
        console.error("Error fetching member details:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchMemberDetails();
  }, [member.id]);

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{member.name}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Member Info */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Member ID</p>
              <p className="font-mono text-sm font-medium">
                {member.studentId || "-"}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Email</p>
              <p className="text-sm font-medium">{member.email}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Role</p>
              <Badge className="mt-1">{member.role}</Badge>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Status</p>
              <Badge
                className="mt-1"
                variant={member.status === "active" ? "default" : "destructive"}
              >
                {member.status}
              </Badge>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Books Borrowed</p>
              <p className="text-2xl font-bold">{member.booksBorrowed}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Outstanding Fines</p>
              <p className="text-2xl font-bold text-destructive">
                ${totalFines.toFixed(2)}
              </p>
            </div>
          </div>

          {/* Borrowing History */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="w-4 h-4" />
                Borrowing History
              </CardTitle>
              <CardDescription>Recent activity for this member</CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
                  <span className="ml-2 text-muted-foreground">
                    Loading history...
                  </span>
                </div>
              ) : borrowingHistory.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No borrowing history found
                </div>
              ) : (
                <div className="rounded-lg border border-border overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Book Title</TableHead>
                        <TableHead>Author</TableHead>
                        <TableHead>Borrow Date</TableHead>
                        <TableHead>Due Date</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {borrowingHistory.map((record, idx) => (
                        <TableRow key={idx}>
                          <TableCell className="font-medium">
                            {record.title}
                          </TableCell>
                          <TableCell className="text-muted-foreground text-sm">
                            {record.author}
                          </TableCell>
                          <TableCell className="text-sm">
                            {record.borrowDate}
                          </TableCell>
                          <TableCell className="text-sm">
                            {record.dueDate}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                record.status === "active"
                                  ? "secondary"
                                  : record.status === "overdue"
                                  ? "destructive"
                                  : "outline"
                              }
                            >
                              {record.status}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1 gap-2 bg-transparent">
              <BookOpen className="w-4 h-4" />
              Issue Book
            </Button>
            {totalFines > 0 && (
              <Button variant="outline" className="flex-1 gap-2 bg-transparent">
                <AlertCircle className="w-4 h-4" />
                Process Payment
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
