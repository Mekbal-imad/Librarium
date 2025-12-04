"use client";

import type React from "react";
import { useState, useEffect, useRef } from "react";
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
import { Textarea } from "@/components/ui/textarea";
import { DialogClose } from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, Loader2, Upload, X, ImageIcon } from "lucide-react";
import { booksApi, genresApi, authorsApi, itemsApi, racksApi } from "@/lib/api";
import type { Genre, Author, Rack } from "@/lib/api";
import { toast } from "sonner";
import Image from "next/image";

interface AddBookFormProps {
  onSuccess: () => void;
}

export function AddBookForm({ onSuccess }: AddBookFormProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form state
  const [title, setTitle] = useState("");
  const [authorName, setAuthorName] = useState("");
  const [isbn, setIsbn] = useState("");
  const [selectedGenreId, setSelectedGenreId] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [coverImage, setCoverImage] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  // Data for selects
  const [genres, setGenres] = useState<Genre[]>([]);
  const [authors, setAuthors] = useState<Author[]>([]);
  const [racks, setRacks] = useState<Rack[]>([]);

  // Fetch genres, authors, and racks on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [genresData, authorsResponse, racksResponse] = await Promise.all([
          genresApi.getAll(),
          authorsApi.getAll(),
          racksApi.getAll(),
        ]);
        setGenres(genresData);
        setAuthors(authorsResponse.data);
        setRacks(racksResponse.data);
      } catch (err) {
        console.error("Error fetching form data:", err);
      }
    };
    fetchData();
  }, []);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Image size should be less than 5MB");
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setImagePreview(base64String);
        setCoverImage(base64String);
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // First, find or create the author
      let authorId: string | undefined;
      const existingAuthor = authors.find(
        (a) => a.name.toLowerCase() === authorName.toLowerCase()
      );

      if (existingAuthor) {
        authorId = existingAuthor.id;
      } else if (authorName.trim()) {
        // Create new author
        const newAuthor = await authorsApi.create({ name: authorName.trim() });
        authorId = newAuthor.id;
      }

      // Create the book/resource
      const book = await booksApi.create({
        title: title.trim(),
        isbn: isbn.trim() || undefined,
        description: description.trim() || undefined,
        coverImage: coverImage || undefined,
        authorIds: authorId ? [authorId] : undefined,
        genreIds: selectedGenreId ? [selectedGenreId] : undefined,
      });

      // Find or create rack for the location
      let rackId: string | undefined;
      if (location.trim()) {
        const existingRack = racks.find(
          (r) => r.identifier.toLowerCase() === location.toLowerCase()
        );
        if (existingRack) {
          rackId = existingRack.id;
        } else {
          const newRack = await racksApi.create({
            identifier: location.trim(),
          });
          rackId = newRack.id;
        }
      }

      // Create items (copies) for the book
      const itemCount = parseInt(quantity) || 1;
      for (let i = 0; i < itemCount; i++) {
        const barcode = `${book.id.slice(0, 8)}-${Date.now()}-${i + 1}`;
        await itemsApi.create({
          barcode,
          resourceId: book.id,
          rackId,
        });
      }

      toast.success(
        `Book "${title}" added successfully with ${itemCount} copies!`
      );
      onSuccess();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to add book";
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
          <Label htmlFor="title">Title *</Label>
          <Input
            id="title"
            placeholder="Book title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="author">Author *</Label>
          <Input
            id="author"
            placeholder="Author name"
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            list="authors-list"
            required
          />
          <datalist id="authors-list">
            {authors.map((author) => (
              <option key={author.id} value={author.name} />
            ))}
          </datalist>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="isbn">ISBN</Label>
          <Input
            id="isbn"
            placeholder="ISBN-13"
            value={isbn}
            onChange={(e) => setIsbn(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="genre">Genre</Label>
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
          <Label htmlFor="quantity">Number of Copies *</Label>
          <Input
            id="quantity"
            type="number"
            placeholder="1"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            min="1"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="location">Rack/Shelf Location *</Label>
          <Input
            id="location"
            placeholder="e.g., Shelf A-1"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            list="racks-list"
            required
          />
          <datalist id="racks-list">
            {racks.map((rack) => (
              <option key={rack.id} value={rack.identifier} />
            ))}
          </datalist>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          placeholder="Brief description of the book..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
        />
      </div>

      {/* Cover Image Upload */}
      <div className="space-y-2">
        <Label>Cover Image</Label>
        <div className="flex items-start gap-4">
          {imagePreview ? (
            <div className="relative w-24 h-32 rounded-md overflow-hidden border">
              <Image
                src={imagePreview}
                alt="Cover preview"
                fill
                className="object-cover"
              />
              <button
                type="button"
                onClick={removeImage}
                className="absolute top-1 right-1 p-1 bg-destructive text-destructive-foreground rounded-full hover:bg-destructive/90"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ) : (
            <div
              onClick={() => fileInputRef.current?.click()}
              className="w-24 h-32 border-2 border-dashed rounded-md flex flex-col items-center justify-center cursor-pointer hover:border-primary hover:bg-muted/50 transition-colors"
            >
              <ImageIcon className="w-6 h-6 text-muted-foreground" />
              <span className="text-xs text-muted-foreground mt-1">Upload</span>
            </div>
          )}
          <div className="flex-1">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="hidden"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              className="bg-transparent"
            >
              <Upload className="w-4 h-4 mr-2" />
              {imagePreview ? "Change Image" : "Select Image"}
            </Button>
            <p className="text-xs text-muted-foreground mt-2">
              PNG, JPG or WEBP. Max 5MB.
            </p>
          </div>
        </div>
      </div>

      <div className="flex gap-3 pt-4">
        <Button type="submit" disabled={loading} className="flex-1">
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Adding...
            </>
          ) : (
            "Add Book"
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
