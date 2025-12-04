"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Plus, Search, Edit2, Trash2, Loader2, Package } from "lucide-react";
import {
  itemsApi,
  booksApi,
  racksApi,
  type Item,
  type Resource,
  type Rack,
} from "@/lib/api";
import { toast } from "sonner";

const statusColors: Record<string, string> = {
  available: "bg-green-500/10 text-green-700 border-green-500/20",
  borrowed: "bg-blue-500/10 text-blue-700 border-blue-500/20",
  reserved: "bg-amber-500/10 text-amber-700 border-amber-500/20",
  lost: "bg-red-500/10 text-red-700 border-red-500/20",
  maintenance: "bg-purple-500/10 text-purple-700 border-purple-500/20",
  damaged: "bg-orange-500/10 text-orange-700 border-orange-500/20",
};

export default function ItemsPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [books, setBooks] = useState<Resource[]>([]);
  const [racks, setRacks] = useState<Rack[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Dialog states
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Item | null>(null);
  const [deletingItem, setDeletingItem] = useState<Item | null>(null);

  // Form states
  const [formLoading, setFormLoading] = useState(false);
  const [barcode, setBarcode] = useState("");
  const [rfid, setRfid] = useState("");
  const [selectedResourceId, setSelectedResourceId] = useState("");
  const [selectedRackId, setSelectedRackId] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("available");
  const [price, setPrice] = useState("");
  const [quantity, setQuantity] = useState("1");

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [itemsRes, booksRes, racksRes] = await Promise.all([
        itemsApi.getAll({
          search: searchTerm || undefined,
          status: statusFilter !== "all" ? statusFilter : undefined,
        }),
        booksApi.getAll({ limit: 100 }),
        racksApi.getAll({ limit: 100 }),
      ]);
      setItems(itemsRes.data);
      setBooks(booksRes);
      setRacks(racksRes.data);
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Failed to load items");
    } finally {
      setLoading(false);
    }
  }, [searchTerm, statusFilter]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const resetForm = () => {
    setBarcode("");
    setRfid("");
    setSelectedResourceId("");
    setSelectedRackId("");
    setSelectedStatus("available");
    setPrice("");
    setQuantity("1");
  };

  const handleAdd = async () => {
    if (!barcode.trim() || !selectedResourceId) {
      toast.error("Barcode and Book are required");
      return;
    }

    const qty = parseInt(quantity) || 1;
    if (qty < 1 || qty > 100) {
      toast.error("Quantity must be between 1 and 100");
      return;
    }

    setFormLoading(true);
    try {
      // Create multiple items if quantity > 1
      const promises = [];
      for (let i = 0; i < qty; i++) {
        const itemBarcode =
          qty > 1
            ? `${barcode.trim()}-${String(i + 1).padStart(3, "0")}`
            : barcode.trim();
        promises.push(
          itemsApi.create({
            barcode: itemBarcode,
            rfid: rfid.trim()
              ? qty > 1
                ? `${rfid.trim()}-${String(i + 1).padStart(3, "0")}`
                : rfid.trim()
              : undefined,
            resourceId: selectedResourceId,
            rackId: selectedRackId || undefined,
            price: price ? parseFloat(price) : undefined,
          })
        );
      }

      await Promise.all(promises);
      toast.success(`${qty} item${qty > 1 ? "s" : ""} added successfully`);
      setIsAddDialogOpen(false);
      resetForm();
      fetchData();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to add item";
      toast.error(message);
    } finally {
      setFormLoading(false);
    }
  };

  const handleEdit = async () => {
    if (!editingItem) return;

    setFormLoading(true);
    try {
      await itemsApi.update(editingItem.id, {
        barcode: barcode.trim() || undefined,
        rfid: rfid.trim() || undefined,
        status: selectedStatus as Item["status"],
        rackId: selectedRackId || null,
        price: price ? parseFloat(price) : undefined,
      });
      toast.success("Item updated successfully");
      setEditingItem(null);
      resetForm();
      fetchData();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to update item";
      toast.error(message);
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingItem) return;

    setFormLoading(true);
    try {
      await itemsApi.delete(deletingItem.id);
      toast.success("Item deleted successfully");
      setDeletingItem(null);
      fetchData();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to delete item";
      toast.error(message);
    } finally {
      setFormLoading(false);
    }
  };

  const openEditDialog = (item: Item) => {
    setEditingItem(item);
    setBarcode(item.barcode);
    setRfid(item.rfid || "");
    setSelectedResourceId(item.resourceId);
    setSelectedRackId(item.rackId || "");
    setSelectedStatus(item.status);
    setPrice(item.price?.toString() || "");
  };

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Items Management</h1>
        <p className="text-muted-foreground mt-1">
          Manage individual book copies and their status.
        </p>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Dialog
          open={isAddDialogOpen}
          onOpenChange={(open) => {
            setIsAddDialogOpen(open);
            if (!open) resetForm();
          }}
        >
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              Add New Item
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Item</DialogTitle>
              <DialogDescription>
                Add a new copy of a book to your inventory.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="book">Book *</Label>
                <Select
                  value={selectedResourceId}
                  onValueChange={setSelectedResourceId}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a book" />
                  </SelectTrigger>
                  <SelectContent>
                    {books.map((book) => (
                      <SelectItem key={book.id} value={book.id}>
                        {book.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="barcode">Barcode *</Label>
                  <Input
                    id="barcode"
                    value={barcode}
                    onChange={(e) => setBarcode(e.target.value)}
                    placeholder="e.g., ITEM-001"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="rfid">RFID (Optional)</Label>
                  <Input
                    id="rfid"
                    value={rfid}
                    onChange={(e) => setRfid(e.target.value)}
                    placeholder="RFID tag"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="rack">Rack Location</Label>
                  <Select
                    value={selectedRackId || "none"}
                    onValueChange={(val) =>
                      setSelectedRackId(val === "none" ? "" : val)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select rack" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No rack assigned</SelectItem>
                      {racks.map((rack) => (
                        <SelectItem key={rack.id} value={rack.id}>
                          {rack.identifier}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="quantity">Number of Copies *</Label>
                  <Input
                    id="quantity"
                    type="number"
                    min="1"
                    max="100"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="1"
                  />
                  <p className="text-xs text-muted-foreground">
                    Barcodes will be auto-numbered (e.g., ITEM-001, ITEM-002)
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="price">Price per Copy (Optional)</Label>
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="0.00"
                  />
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <Button
                  onClick={handleAdd}
                  disabled={formLoading}
                  className="flex-1"
                >
                  {formLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Adding...
                    </>
                  ) : (
                    `Add ${
                      parseInt(quantity) > 1 ? `${quantity} Items` : "Item"
                    }`
                  )}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setIsAddDialogOpen(false)}
                  disabled={formLoading}
                  className="flex-1 bg-transparent"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by barcode or RFID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="available">Available</SelectItem>
            <SelectItem value="borrowed">Borrowed</SelectItem>
            <SelectItem value="reserved">Reserved</SelectItem>
            <SelectItem value="lost">Lost</SelectItem>
            <SelectItem value="maintenance">Maintenance</SelectItem>
            <SelectItem value="damaged">Damaged</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Items Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="w-5 h-5" />
            All Items
          </CardTitle>
          <CardDescription>
            {items.length} item{items.length !== 1 ? "s" : ""} in inventory
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <div className="rounded-lg border border-border overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-border">
                    <TableHead>Barcode</TableHead>
                    <TableHead>Book Title</TableHead>
                    <TableHead>RFID</TableHead>
                    <TableHead>Rack</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.length > 0 ? (
                    items.map((item) => (
                      <TableRow
                        key={item.id}
                        className="border-border hover:bg-muted/50"
                      >
                        <TableCell className="font-mono text-sm">
                          {item.barcode}
                        </TableCell>
                        <TableCell className="font-medium">
                          {item.resource?.title || "Unknown"}
                        </TableCell>
                        <TableCell className="text-muted-foreground font-mono text-sm">
                          {item.rfid || "-"}
                        </TableCell>
                        <TableCell>{item.rack?.identifier || "-"}</TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={
                              statusColors[item.status] ||
                              statusColors.available
                            }
                          >
                            {item.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => openEditDialog(item)}
                              className="h-8 w-8 p-0"
                            >
                              <Edit2 className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                              onClick={() => setDeletingItem(item)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className="text-center text-muted-foreground py-8"
                      >
                        No items found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      {editingItem && (
        <Dialog
          open={!!editingItem}
          onOpenChange={(open) => {
            if (!open) {
              setEditingItem(null);
              resetForm();
            }
          }}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Item</DialogTitle>
              <DialogDescription>
                Update item details and status.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Book</Label>
                <Input
                  value={editingItem.resource?.title || "Unknown"}
                  disabled
                  className="bg-muted"
                />
                <p className="text-xs text-muted-foreground">
                  Book cannot be changed for existing items
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-barcode">Barcode</Label>
                  <Input
                    id="edit-barcode"
                    value={barcode}
                    onChange={(e) => setBarcode(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-rfid">RFID</Label>
                  <Input
                    id="edit-rfid"
                    value={rfid}
                    onChange={(e) => setRfid(e.target.value)}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-status">Status</Label>
                  <Select
                    value={selectedStatus}
                    onValueChange={setSelectedStatus}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="available">Available</SelectItem>
                      <SelectItem value="borrowed">Borrowed</SelectItem>
                      <SelectItem value="reserved">Reserved</SelectItem>
                      <SelectItem value="lost">Lost</SelectItem>
                      <SelectItem value="maintenance">Maintenance</SelectItem>
                      <SelectItem value="damaged">Damaged</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-rack">Rack Location</Label>
                  <Select
                    value={selectedRackId || "none"}
                    onValueChange={(val) =>
                      setSelectedRackId(val === "none" ? "" : val)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select rack" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No rack assigned</SelectItem>
                      {racks.map((rack) => (
                        <SelectItem key={rack.id} value={rack.id}>
                          {rack.identifier}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-price">Price</Label>
                <Input
                  id="edit-price"
                  type="number"
                  step="0.01"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="0.00"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <Button
                  onClick={handleEdit}
                  disabled={formLoading}
                  className="flex-1"
                >
                  {formLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "Save Changes"
                  )}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setEditingItem(null);
                    resetForm();
                  }}
                  disabled={formLoading}
                  className="flex-1 bg-transparent"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Delete Confirmation */}
      <AlertDialog
        open={!!deletingItem}
        onOpenChange={(open) => !open && setDeletingItem(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Item</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete item &quot;{deletingItem?.barcode}
              &quot;? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={formLoading}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={formLoading}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {formLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
