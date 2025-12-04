"use client";

import type React from "react";
import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DialogClose } from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, Loader2, Upload, X, ImageIcon } from "lucide-react";
import { booksApi, genresApi, type Genre } from "@/lib/api";
import { toast } from "sonner";

interface Book {
  id: string;
  title: string;
  author: string;
  isbn: string;
  genre: string;
  quantity: number;
  location: string;
  coverImage?: string | null;
}

interface EditBookFormProps {
  book: Book;
  onSuccess: () => void;
}

export function EditBookForm({ book, onSuccess }: EditBookFormProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [title, setTitle] = useState(book.title);
  const [isbn, setIsbn] = useState(book.isbn);
  const [selectedGenreId, setSelectedGenreId] = useState("");
  const [coverImage, setCoverImage] = useState<string | null>(
    book.coverImage || null
  );
  const [imagePreview, setImagePreview] = useState<string | null>(
    book.coverImage || null
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Data for selects
  const [genres, setGenres] = useState<Genre[]>([]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Image must be less than 5MB");
        return;
      }

      // Validate file type
      if (!file.type.startsWith("image/")) {
        toast.error("Please select an image file");
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setCoverImage(base64String);
        setImagePreview(base64String);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setCoverImage(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const genresData = await genresApi.getAll();
        setGenres(genresData);

        // Find the current genre
        const currentGenre = genresData.find(
          (g) => g.name.toLowerCase() === book.genre.toLowerCase()
        );
        if (currentGenre) {
          setSelectedGenreId(currentGenre.id);
        }
      } catch (err) {
        console.error("Error fetching form data:", err);
      }
    };
    fetchData();
  }, [book.genre]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await booksApi.update(book.id, {
        title: title.trim(),
        isbn: isbn.trim() || undefined,
        genreIds: selectedGenreId ? [selectedGenreId] : undefined,
        coverImage: coverImage || undefined,
      });

      toast.success(`Book "${title}" updated successfully!`);
      onSuccess();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to update book";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="edit-title">Title *</Label>
          <Input
            id="edit-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="edit-author">Author</Label>
          <Input
            id="edit-author"
            defaultValue={book.author}
            disabled
            className="bg-muted"
          />
          <p className="text-xs text-muted-foreground">
            Author cannot be changed directly
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="edit-isbn">ISBN</Label>
          <Input
            id="edit-isbn"
            value={isbn}
            onChange={(e) => setIsbn(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="edit-genre">Genre</Label>
          <Select value={selectedGenreId} onValueChange={setSelectedGenreId}>
            <SelectTrigger>
              <SelectValue placeholder="Select genre" />
            </SelectTrigger>
            <SelectContent>
              {genres.map((genre) => (
                <SelectItem key={genre.id} value={genre.id}>
                  {genre.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="edit-quantity">Copies</Label>
          <Input
            id="edit-quantity"
            type="number"
            defaultValue={book.quantity}
            disabled
            className="bg-muted"
          />
          <p className="text-xs text-muted-foreground">
            Manage copies in Items section
          </p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="edit-location">Location</Label>
          <Input
            id="edit-location"
            defaultValue={book.location}
            disabled
            className="bg-muted"
          />
          <p className="text-xs text-muted-foreground">
            Manage locations in Items section
          </p>
        </div>
      </div>

      {/* Cover Image Upload */}
      <div className="space-y-2">
        <Label>Cover Image</Label>
        <div className="flex items-start gap-4">
          {imagePreview ? (
            <div className="relative">
              <Image
                src={imagePreview}
                alt="Cover preview"
                width={96}
                height={128}
                className="object-cover rounded-md border"
              />
              <button
                type="button"
                onClick={removeImage}
                className="absolute -top-2 -right-2 p-1 bg-destructive text-destructive-foreground rounded-full hover:bg-destructive/90"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ) : (
            <div className="w-24 h-32 border-2 border-dashed rounded-md flex items-center justify-center bg-muted/50">
              <ImageIcon className="w-8 h-8 text-muted-foreground" />
            </div>
          )}
          <div className="flex-1 space-y-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="hidden"
              id="edit-cover-image"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              className="bg-transparent"
            >
              <Upload className="w-4 h-4 mr-2" />
              {imagePreview ? "Change Image" : "Upload Image"}
            </Button>
            <p className="text-xs text-muted-foreground">
              JPG, PNG or WebP. Max 5MB.
            </p>
          </div>
        </div>
      </div>

      <div className="flex gap-3 pt-4">
        <Button type="submit" disabled={loading} className="flex-1">
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : (
            "Save Changes"
          )}
        </Button>
        <DialogClose asChild>
          <Button
            type="button"
            variant="outline"
            className="flex-1 bg-transparent"
            disabled={loading}
          >
            Cancel
          </Button>
        </DialogClose>
      </div>
    </form>
  );
}
