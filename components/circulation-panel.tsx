"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RotateCcw, CheckCircle, Loader2, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  transactionsApi,
  itemsApi,
  usersApi,
  type Item,
  type Member,
  type Transaction,
} from "@/lib/api";
import { toast } from "sonner";

export function CirculationPanel() {
  // Issue book state
  const [issueLoading, setIssueLoading] = useState(false);
  const [memberSearch, setMemberSearch] = useState("");
  const [itemSearch, setItemSearch] = useState("");
  const [foundMember, setFoundMember] = useState<Member | null>(null);
  const [foundItem, setFoundItem] = useState<Item | null>(null);
  const [dueDate, setDueDate] = useState(
    new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]
  );

  // Return book state
  const [returnLoading, setReturnLoading] = useState(false);
  const [returnBarcode, setReturnBarcode] = useState("");
  const [foundTransaction, setFoundTransaction] = useState<Transaction | null>(
    null
  );
  const [searchingReturn, setSearchingReturn] = useState(false);

  // Search for member
  const searchMember = async () => {
    if (!memberSearch.trim()) return;

    try {
      const response = await usersApi.getAll({ search: memberSearch });
      if (response.data.length > 0) {
        setFoundMember(response.data[0]);
      } else {
        setFoundMember(null);
        toast.error("Member not found");
      }
    } catch (error) {
      console.error("Error searching member:", error);
      toast.error("Error searching for member");
    }
  };

  // Search for item by barcode
  const searchItem = async () => {
    if (!itemSearch.trim()) return;

    try {
      const response = await itemsApi.getAll({ search: itemSearch });
      const item = response.data.find(
        (i) => i.barcode.toLowerCase() === itemSearch.toLowerCase()
      );
      if (item) {
        setFoundItem(item);
        if (item.status !== "available") {
          toast.warning(`Item is currently ${item.status}`);
        }
      } else {
        setFoundItem(null);
        toast.error("Item not found");
      }
    } catch (error) {
      console.error("Error searching item:", error);
      toast.error("Error searching for item");
    }
  };

  // Issue book
  const handleIssueBook = async () => {
    if (!foundMember || !foundItem) {
      toast.error("Please select both a member and a book");
      return;
    }

    if (foundItem.status !== "available") {
      toast.error("This item is not available for borrowing");
      return;
    }

    setIssueLoading(true);
    try {
      await transactionsApi.create({
        userId: foundMember.id,
        itemId: foundItem.id,
        dueDate: dueDate,
      });

      toast.success("Book issued successfully");

      // Reset form
      setFoundMember(null);
      setFoundItem(null);
      setMemberSearch("");
      setItemSearch("");
    } catch (error) {
      console.error("Error issuing book:", error);
      toast.error("Failed to issue book");
    } finally {
      setIssueLoading(false);
    }
  };

  // Search for active transaction by barcode
  const searchTransaction = async () => {
    if (!returnBarcode.trim()) return;

    setSearchingReturn(true);
    try {
      // First find the item
      const itemsResponse = await itemsApi.getAll({ search: returnBarcode });
      const item = itemsResponse.data.find(
        (i) => i.barcode.toLowerCase() === returnBarcode.toLowerCase()
      );

      if (!item) {
        setFoundTransaction(null);
        toast.error("Item not found");
        setSearchingReturn(false);
        return;
      }

      // Then find active transaction for this item
      const transactionsResponse = await transactionsApi.getAll({
        itemId: item.id,
        status: "active",
      });

      if (transactionsResponse.data.length > 0) {
        setFoundTransaction(transactionsResponse.data[0]);
      } else {
        // Check for overdue
        const overdueResponse = await transactionsApi.getAll({
          itemId: item.id,
          status: "overdue",
        });
        if (overdueResponse.data.length > 0) {
          setFoundTransaction(overdueResponse.data[0]);
        } else {
          setFoundTransaction(null);
          toast.error("No active loan found for this item");
        }
      }
    } catch (error) {
      console.error("Error searching transaction:", error);
      toast.error("Error searching for loan");
    } finally {
      setSearchingReturn(false);
    }
  };

  // Return book
  const handleReturnBook = async () => {
    if (!foundTransaction) {
      toast.error("No transaction selected");
      return;
    }

    setReturnLoading(true);
    try {
      await transactionsApi.return(foundTransaction.id);
      toast.success("Book returned successfully");

      // Reset form
      setFoundTransaction(null);
      setReturnBarcode("");
    } catch (error) {
      console.error("Error returning book:", error);
      toast.error("Failed to return book");
    } finally {
      setReturnLoading(false);
    }
  };

  // Calculate fine for overdue
  const calculateFine = (dueDate: string): number => {
    const due = new Date(dueDate);
    const today = new Date();
    const diffTime = today.getTime() - due.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays > 0) {
      return diffDays * 0.5; // $0.50 per day
    }
    return 0;
  };

  return (
    <Tabs defaultValue="issue" className="space-y-4">
      <TabsList>
        <TabsTrigger value="issue">Issue Book</TabsTrigger>
        <TabsTrigger value="return">Return Book</TabsTrigger>
      </TabsList>

      <TabsContent value="issue" className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <RotateCcw className="w-4 h-4" />
              Issue Book to Member
            </CardTitle>
            <CardDescription>
              Search for member and book to issue
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="member-search">Member ID / Email / Name</Label>
                <div className="flex gap-2">
                  <Input
                    id="member-search"
                    placeholder="Search member..."
                    value={memberSearch}
                    onChange={(e) => setMemberSearch(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && searchMember()}
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={searchMember}
                  >
                    Find
                  </Button>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="item-search">Book Barcode</Label>
                <div className="flex gap-2">
                  <Input
                    id="item-search"
                    placeholder="Enter barcode..."
                    value={itemSearch}
                    onChange={(e) => setItemSearch(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && searchItem()}
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={searchItem}
                  >
                    Find
                  </Button>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="due-date">Due Date</Label>
              <Input
                id="due-date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>

            {foundMember && (
              <div className="bg-muted p-4 rounded-lg space-y-2">
                <p className="text-sm text-muted-foreground">Member Details:</p>
                <p className="font-medium">{foundMember.name}</p>
                <p className="text-sm text-muted-foreground">
                  {foundMember.email}
                </p>
                <p className="text-sm text-muted-foreground">
                  Books borrowed: {foundMember.booksBorrowed} / Max:{" "}
                  {foundMember.maxItems}
                </p>
              </div>
            )}

            {foundItem && (
              <div className="bg-muted p-4 rounded-lg space-y-2">
                <p className="text-sm text-muted-foreground">Book Details:</p>
                <p className="font-medium">{foundItem.resource?.title}</p>
                <p className="text-sm text-muted-foreground">
                  Barcode: {foundItem.barcode}
                </p>
                <p className="text-sm text-muted-foreground">
                  Status:{" "}
                  <span
                    className={
                      foundItem.status === "available"
                        ? "text-green-600"
                        : "text-red-600"
                    }
                  >
                    {foundItem.status}
                  </span>
                </p>
              </div>
            )}

            <Button
              className="w-full gap-2"
              size="lg"
              onClick={handleIssueBook}
              disabled={issueLoading || !foundMember || !foundItem}
            >
              {issueLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <RotateCcw className="w-4 h-4" />
              )}
              Issue Book
            </Button>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="return" className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4" />
              Return Book
            </CardTitle>
            <CardDescription>
              Enter book barcode to process return
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="return-barcode">Book Barcode</Label>
              <div className="flex gap-2">
                <Input
                  id="return-barcode"
                  placeholder="Enter barcode..."
                  value={returnBarcode}
                  onChange={(e) => setReturnBarcode(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && searchTransaction()}
                />
                <Button
                  type="button"
                  variant="secondary"
                  onClick={searchTransaction}
                  disabled={searchingReturn}
                >
                  {searchingReturn ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    "Find"
                  )}
                </Button>
              </div>
            </div>

            {foundTransaction && (
              <div className="bg-muted p-4 rounded-lg space-y-3">
                <div>
                  <p className="text-sm text-muted-foreground">Book</p>
                  <p className="font-medium">
                    {foundTransaction.item.resource.title}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Borrowed by</p>
                  <p className="font-medium">{foundTransaction.user.name}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Due Date</p>
                  <p className="font-medium">
                    {new Date(foundTransaction.dueDate).toLocaleDateString()}
                  </p>
                </div>
                {calculateFine(foundTransaction.dueDate) > 0 && (
                  <div className="pt-2 border-t border-border">
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>
                        Overdue by{" "}
                        {Math.ceil(
                          (new Date().getTime() -
                            new Date(foundTransaction.dueDate).getTime()) /
                            (1000 * 60 * 60 * 24)
                        )}{" "}
                        days
                        <p className="text-lg font-bold mt-1">
                          Fine: $
                          {calculateFine(foundTransaction.dueDate).toFixed(2)}
                        </p>
                      </AlertDescription>
                    </Alert>
                  </div>
                )}
              </div>
            )}

            <Button
              className="w-full gap-2"
              size="lg"
              onClick={handleReturnBook}
              disabled={returnLoading || !foundTransaction}
            >
              {returnLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <CheckCircle className="w-4 h-4" />
              )}
              Confirm Return
            </Button>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
