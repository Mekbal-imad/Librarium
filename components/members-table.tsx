"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Edit2, Eye, Loader2 } from "lucide-react";
import { MemberDetailsDialog } from "./member-details-dialog";
import { usersApi, type Member } from "@/lib/api";
import { toast } from "sonner";

function RoleBadge({ role }: { role: string }) {
  const config = {
    user: "bg-blue-500/10 text-blue-700 border-blue-500/20",
    admin: "bg-purple-500/10 text-purple-700 border-purple-500/20",
  };
  const displayRole = role === "user" ? "member" : role;
  return (
    <Badge
      variant="outline"
      className={config[role as keyof typeof config] || config.user}
    >
      {displayRole}
    </Badge>
  );
}

function StatusBadge({ status }: { status: string }) {
  const config: Record<string, string> = {
    active: "bg-green-500/10 text-green-700 border-green-500/20",
    suspended: "bg-red-500/10 text-red-700 border-red-500/20",
    inactive: "bg-gray-500/10 text-gray-700 border-gray-500/20",
  };
  return (
    <Badge variant="outline" className={config[status] || config.active}>
      {status}
    </Badge>
  );
}

export function MembersTable({
  searchTerm = "",
  role = "all",
}: {
  searchTerm?: string;
  role?: string;
}) {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);

  const fetchMembers = useCallback(async () => {
    try {
      setLoading(true);
      const response = await usersApi.getAll({
        search: searchTerm || undefined,
        role: role !== "all" ? role : undefined,
      });
      setMembers(response.data);
    } catch (error) {
      console.error("Error fetching members:", error);
      toast.error("Failed to load members");
    } finally {
      setLoading(false);
    }
  }, [searchTerm, role]);

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      fetchMembers();
    }, 300);

    return () => clearTimeout(debounceTimer);
  }, [fetchMembers]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        <span className="ml-2 text-muted-foreground">Loading members...</span>
      </div>
    );
  }

  return (
    <>
      <div className="rounded-lg border border-border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="border-border">
              <TableHead>Name</TableHead>
              <TableHead>Member ID</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead className="text-right">Books Borrowed</TableHead>
              <TableHead className="text-right">Fines</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {members.length > 0 ? (
              members.map((member) => (
                <TableRow
                  key={member.id}
                  className="border-border hover:bg-muted/50"
                >
                  <TableCell className="font-medium text-foreground">
                    {member.name}
                  </TableCell>
                  <TableCell className="text-muted-foreground font-mono text-sm">
                    {member.memberId || "-"}
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {member.email}
                  </TableCell>
                  <TableCell>
                    <RoleBadge role={member.role} />
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {member.booksBorrowed}
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    ${member.fines.toFixed(2)}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={member.status} />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedMember(member)}
                        className="h-8 w-8 p-0"
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                        <Edit2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={8}
                  className="text-center text-muted-foreground py-8"
                >
                  No members found matching your criteria
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {selectedMember && (
        <MemberDetailsDialog
          member={{
            id: selectedMember.id,
            name: selectedMember.name,
            studentId: selectedMember.memberId || "",
            email: selectedMember.email,
            role: selectedMember.role === "admin" ? "admin" : "member",
            booksBorrowed: selectedMember.booksBorrowed,
            fines: selectedMember.fines,
            status: selectedMember.status as "active" | "suspended",
            joinDate: selectedMember.createdAt.split("T")[0],
          }}
          onClose={() => setSelectedMember(null)}
        />
      )}
    </>
  );
}
