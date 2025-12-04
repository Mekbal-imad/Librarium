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
import { Plus, Loader2, Tag } from "lucide-react";
import { genresApi, type Genre } from "@/lib/api";
import { toast } from "sonner";

export default function GenresPage() {
  const [genres, setGenres] = useState<Genre[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [newGenre, setNewGenre] = useState({ name: "", image: "" });
  const [dialogOpen, setDialogOpen] = useState(false);

  const fetchGenres = async () => {
    try {
      setLoading(true);
      const data = await genresApi.getAll();
      setGenres(data);
    } catch (error) {
      console.error("Error fetching genres:", error);
      toast.error("Failed to load genres");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGenres();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGenre.name.trim()) {
      toast.error("Genre name is required");
      return;
    }

    setCreating(true);
    try {
      await genresApi.create({
        name: newGenre.name,
        image: newGenre.image || undefined,
      });
      toast.success("Genre created successfully");
      setNewGenre({ name: "", image: "" });
      setDialogOpen(false);
      fetchGenres();
    } catch (error) {
      console.error("Error creating genre:", error);
      toast.error("Failed to create genre");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Genres / Categories
          </h1>
          <p className="text-muted-foreground">
            Manage book genres and categories
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Add Genre
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Genre</DialogTitle>
              <DialogDescription>
                Create a new genre/category for books
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Genre Name</Label>
                <Input
                  id="name"
                  placeholder="e.g., Science Fiction"
                  value={newGenre.name}
                  onChange={(e) =>
                    setNewGenre((prev) => ({ ...prev, name: e.target.value }))
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="image">Image URL (optional)</Label>
                <Input
                  id="image"
                  placeholder="https://example.com/image.jpg"
                  value={newGenre.image}
                  onChange={(e) =>
                    setNewGenre((prev) => ({ ...prev, image: e.target.value }))
                  }
                />
              </div>
              <div className="flex gap-3 pt-4">
                <Button type="submit" disabled={creating} className="flex-1">
                  {creating ? "Creating..." : "Create Genre"}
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
            <Tag className="w-5 h-5" />
            All Genres
          </CardTitle>
          <CardDescription>
            {genres.length} genre{genres.length !== 1 ? "s" : ""} in the system
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
              <span className="ml-2 text-muted-foreground">
                Loading genres...
              </span>
            </div>
          ) : (
            <div className="rounded-lg border border-border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead className="text-right">Books</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {genres.length > 0 ? (
                    genres.map((genre) => (
                      <TableRow key={genre.id}>
                        <TableCell className="font-medium">
                          {genre.name}
                        </TableCell>
                        <TableCell className="text-right">
                          {genre._count?.resources || 0}
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={2}
                        className="text-center text-muted-foreground py-8"
                      >
                        No genres found. Create one to get started.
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
