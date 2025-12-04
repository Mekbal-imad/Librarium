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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Edit2, Trash2, Loader2 } from "lucide-react";
import { EditBookForm } from "./edit-book-form";
import { booksApi, type Resource } from "@/lib/api";
import { toast } from "sonner";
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

interface BookTableItem {
  id: string;
  title: string;
  author: string;
  isbn: string;
  genre: string;
  quantity: number;
  available: number;
  borrowed: number;
  location: string;
  status: "available" | "borrowed" | "reserved";
  coverImage?: string | null;
  resource?: Resource;
}

function StatusBadge({ status }: { status: string }) {
  const config = {
    available: "bg-green-500/10 text-green-700 border-green-500/20",
    borrowed: "bg-blue-500/10 text-blue-700 border-blue-500/20",
    reserved: "bg-amber-500/10 text-amber-700 border-amber-500/20",
  };
  return (
    <Badge
      variant="outline"
      className={config[status as keyof typeof config] || config.available}
    >
      {status}
    </Badge>
  );
}

function transformResourceToBook(resource: Resource): BookTableItem {
  const availableCount =
    resource.items?.filter((item) => item.status === "available").length || 0;
  const borrowedCount =
    resource.items?.filter((item) => item.status === "borrowed").length || 0;
  const reservedCount =
    resource.items?.filter((item) => item.status === "reserved").length || 0;

  // Get the primary location from items
  const locations =
    resource.items?.map((item) => item.barcode).filter(Boolean) || [];
  const location = locations[0] || "Unknown";

  // Determine overall status
  let status: "available" | "borrowed" | "reserved" = "available";
  if (availableCount === 0 && borrowedCount > 0) status = "borrowed";
  if (reservedCount > 0 && availableCount === 0) status = "reserved";

  return {
    id: resource.id,
    title: resource.title,
    author: resource.authors?.map((a) => a.name).join(", ") || "Unknown",
    isbn: resource.isbn || "",
    genre: resource.genres?.[0]?.name || "Uncategorized",
    quantity: resource._count?.items || resource.items?.length || 0,
    available: availableCount,
    borrowed: borrowedCount,
    location,
    status,
    coverImage: resource.coverImage,
    resource,
  };
}

export function BooksTable({
  searchTerm = "",
  genre = "all",
  status = "all",
}: {
  searchTerm?: string;
  genre?: string;
  status?: string;
}) {
  const [books, setBooks] = useState<BookTableItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingBook, setEditingBook] = useState<BookTableItem | null>(null);
  const [deletingBook, setDeletingBook] = useState<BookTableItem | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchBooks = useCallback(async () => {
    try {
      setLoading(true);
      const resources = await booksApi.getAll({
        search: searchTerm || undefined,
      });
      const transformedBooks = resources.map(transformResourceToBook);
      setBooks(transformedBooks);
    } catch (error) {
      console.error("Error fetching books:", error);
      toast.error("Failed to load books");
    } finally {
      setLoading(false);
    }
  }, [searchTerm]);

  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);

  const filteredBooks = books.filter((book) => {
    const matchesGenre =
      genre === "all" || book.genre.toLowerCase() === genre.toLowerCase();
    const matchesStatus = status === "all" || book.status === status;
    return matchesGenre && matchesStatus;
  });

  const handleDelete = async () => {
    if (!deletingBook) return;

    setDeleteLoading(true);
    try {
      await booksApi.delete(deletingBook.id);
      toast.success(`"${deletingBook.title}" deleted successfully`);
      setDeletingBook(null);
      fetchBooks();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to delete book";
      toast.error(message);
    } finally {
      setDeleteLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <>
      <div className="rounded-lg border border-border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="border-border">
              <TableHead>Title</TableHead>
              <TableHead>Author</TableHead>
              <TableHead>ISBN</TableHead>
              <TableHead>Genre</TableHead>
              <TableHead className="text-right">Available</TableHead>
              <TableHead className="text-right">Borrowed</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredBooks.length > 0 ? (
              filteredBooks.map((book) => (
                <TableRow
                  key={book.id}
                  className="border-border hover:bg-muted/50"
                >
                  <TableCell className="font-medium text-foreground">
                    {book.title}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {book.author}
                  </TableCell>
                  <TableCell className="text-muted-foreground font-mono text-sm">
                    {book.isbn || "-"}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">{book.genre}</Badge>
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {book.available}
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {book.borrowed}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={book.status} />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setEditingBook(book)}
                        className="h-8 w-8 p-0"
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                        onClick={() => setDeletingBook(book)}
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
                  colSpan={8}
                  className="text-center text-muted-foreground py-8"
                >
                  No books found matching your criteria
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {editingBook && (
        <Dialog
          open={!!editingBook}
          onOpenChange={(open) => !open && setEditingBook(null)}
        >
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Edit Book</DialogTitle>
              <DialogDescription>Update the book details.</DialogDescription>
            </DialogHeader>
            <EditBookForm
              book={{
                id: editingBook.id,
                title: editingBook.title,
                author: editingBook.author,
                isbn: editingBook.isbn,
                genre: editingBook.genre,
                quantity: editingBook.quantity,
                location: editingBook.location,
                coverImage: editingBook.coverImage,
              }}
              onSuccess={() => {
                setEditingBook(null);
                fetchBooks();
              }}
            />
          </DialogContent>
        </Dialog>
      )}

      <AlertDialog
        open={!!deletingBook}
        onOpenChange={(open) => !open && setDeletingBook(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Book</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete &quot;{deletingBook?.title}&quot;?
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteLoading}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleteLoading}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteLoading ? (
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
    </>
  );
}
