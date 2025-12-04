"use client";

import { useState, useEffect } from "react";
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
import { Textarea } from "@/components/ui/textarea";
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
  DialogClose,
} from "@/components/ui/dialog";
import { Plus, Loader2, Users } from "lucide-react";
import { authorsApi, type Author } from "@/lib/api";
import { toast } from "sonner";

export default function AuthorsPage() {
  const [authors, setAuthors] = useState<Author[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [newAuthor, setNewAuthor] = useState({ name: "", bio: "", image: "" });
  const [dialogOpen, setDialogOpen] = useState(false);

  const fetchAuthors = async () => {
    try {
      setLoading(true);
      const response = await authorsApi.getAll();
      setAuthors(response.data);
    } catch (error) {
      console.error("Error fetching authors:", error);
      toast.error("Failed to load authors");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuthors();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAuthor.name.trim()) {
      toast.error("Author name is required");
      return;
    }

    setCreating(true);
    try {
      await authorsApi.create({
        name: newAuthor.name,
        bio: newAuthor.bio || undefined,
        image: newAuthor.image || undefined,
      });
      toast.success("Author created successfully");
      setNewAuthor({ name: "", bio: "", image: "" });
      setDialogOpen(false);
      fetchAuthors();
    } catch (error) {
      console.error("Error creating author:", error);
      toast.error("Failed to create author");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Authors</h1>
          <p className="text-muted-foreground">Manage book authors</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Add Author
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Author</DialogTitle>
              <DialogDescription>Create a new author entry</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Author Name</Label>
                <Input
                  id="name"
                  placeholder="e.g., Robert C. Martin"
                  value={newAuthor.name}
                  onChange={(e) =>
                    setNewAuthor((prev) => ({ ...prev, name: e.target.value }))
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="bio">Biography (optional)</Label>
                <Textarea
                  id="bio"
                  placeholder="Author biography..."
                  value={newAuthor.bio}
                  onChange={(e) =>
                    setNewAuthor((prev) => ({ ...prev, bio: e.target.value }))
                  }
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="image">Image URL (optional)</Label>
                <Input
                  id="image"
                  placeholder="https://example.com/image.jpg"
                  value={newAuthor.image}
                  onChange={(e) =>
                    setNewAuthor((prev) => ({ ...prev, image: e.target.value }))
                  }
                />
              </div>
              <div className="flex gap-3 pt-4">
                <Button type="submit" disabled={creating} className="flex-1">
                  {creating ? "Creating..." : "Create Author"}
                </Button>
                <DialogClose asChild>
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1 bg-transparent"
                  >
                    Cancel
                  </Button>
                </DialogClose>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            All Authors
          </CardTitle>
          <CardDescription>
            {authors.length} author{authors.length !== 1 ? "s" : ""} in the
            system
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
              <span className="ml-2 text-muted-foreground">
                Loading authors...
              </span>
            </div>
          ) : (
            <div className="rounded-lg border border-border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Biography</TableHead>
                    <TableHead className="text-right">Books</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {authors.length > 0 ? (
                    authors.map((author) => (
                      <TableRow key={author.id}>
                        <TableCell className="font-medium">
                          {author.name}
                        </TableCell>
                        <TableCell className="text-muted-foreground max-w-xs truncate">
                          {author.bio || "-"}
                        </TableCell>
                        <TableCell className="text-right">
                          {author._count?.resources || 0}
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={3}
                        className="text-center text-muted-foreground py-8"
                      >
                        No authors found. Create one to get started.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
