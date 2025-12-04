"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { BookOpen, Search, Filter, Loader2, BookMarked } from "lucide-react";
import {
  booksApi,
  genresApi,
  reservationsApi,
  transactionsApi,
  type Resource,
  type Genre,
  type Author,
  type Item,
} from "@/lib/api";
import { useSession } from "@/components/session-provider";
import { toast } from "sonner";
import Image from "next/image";

export default function BrowseCatalogPage() {
  const searchParams = useSearchParams();
  const [books, setBooks] = useState<Resource[]>([]);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGenre, setSelectedGenre] = useState<string>("all");
  const [, setSelectedBook] = useState<Resource | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const session = useSession();

  // Initialize search query from URL parameter
  useEffect(() => {
    const urlSearchQuery = searchParams.get("search");
    if (urlSearchQuery) {
      setSearchQuery(urlSearchQuery);
    }
  }, [searchParams]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [booksResponse, genresData] = await Promise.all([
          booksApi.getAll({ limit: 50 }),
          genresApi.getAll(),
        ]);
        setBooks(booksResponse);
        setGenres(genresData);
      } catch (error) {
        console.error("Error fetching catalog:", error);
        toast.error("Failed to load catalog");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleReserve = async (book: Resource) => {
    if (!session?.user?.id) {
      toast.error("Please log in to reserve books");
      return;
    }

    setActionLoading(true);
    try {
      // Calculate expiry date (7 days from now)
      const expiryDate = new Date();
      expiryDate.setDate(expiryDate.getDate() + 7);

      await reservationsApi.create({
        userId: session.user.id,
        resourceId: book.id,
        expiryDate: expiryDate.toISOString(),
      });
      toast.success(
        `Reserved "${book.title}" successfully! You'll be notified when it's available.`
      );
      setSelectedBook(null);
    } catch (error) {
      console.error("Error reserving book:", error);
      const message =
        error instanceof Error ? error.message : "Failed to reserve book";
      toast.error(message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleBorrow = async (book: Resource) => {
    if (!session?.user?.id) {
      toast.error("Please log in to borrow books");
      return;
    }

    // Find an available item
    const availableItem = book.items?.find(
      (item: Item) => item.status === "available"
    );
    if (!availableItem) {
      toast.error("No available copies to borrow");
      return;
    }

    setActionLoading(true);
    try {
      // Calculate due date (14 days from now)
      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + 14);

      await transactionsApi.create({
        userId: session.user.id,
        itemId: availableItem.id,
        dueDate: dueDate.toISOString(),
      });
      toast.success(`Borrowed "${book.title}" successfully! Due in 14 days.`);
      setSelectedBook(null);
      // Refresh books to update availability
      const booksResponse = await booksApi.getAll({ limit: 50 });
      setBooks(booksResponse);
    } catch (error) {
      console.error("Error borrowing book:", error);
      const message =
        error instanceof Error ? error.message : "Failed to borrow book";
      toast.error(message);
    } finally {
      setActionLoading(false);
    }
  };

  const filteredBooks = books.filter((book) => {
    const matchesSearch =
      book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.authors?.some((a: Author) =>
        a.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    const matchesGenre =
      selectedGenre === "all" ||
      book.genres?.some((g: Genre) => g.id === selectedGenre);
    return matchesSearch && matchesGenre;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        <span className="ml-2 text-muted-foreground">Loading catalog...</span>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Browse Catalog</h1>
        <p className="text-muted-foreground mt-1">
          Explore our collection and reserve books
        </p>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by title or author..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={selectedGenre} onValueChange={setSelectedGenre}>
          <SelectTrigger className="w-full md:w-48">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue placeholder="All Genres" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Genres</SelectItem>
            {genres.map((genre) => (
              <SelectItem key={genre.id} value={genre.id}>
                {genre.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Books Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredBooks.map((book) => {
          const availableCopies =
            book.items?.filter((i: Item) => i.status === "available").length ||
            0;
          const totalCopies = book.items?.length || 0;

          return (
            <Card
              key={book.id}
              className="overflow-hidden hover:shadow-lg transition-shadow flex flex-col h-[420px]"
            >
              <div className="h-[250px] bg-muted flex items-center justify-center flex-shrink-0">
                {book.coverImage ? (
                  <Image
                    src={book.coverImage}
                    alt={book.title}
                    width={200}
                    height={250}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <BookOpen className="w-16 h-16 text-muted-foreground" />
                )}
              </div>
              <CardContent className="p-4 flex flex-col flex-grow">
                <h3 className="font-semibold line-clamp-1">{book.title}</h3>
                <p className="text-sm text-muted-foreground line-clamp-1">
                  {book.authors?.map((a) => a.name).join(", ") ||
                    "Unknown Author"}
                </p>
                <div className="flex items-center justify-between mt-auto pt-3">
                  <Badge
                    variant={availableCopies > 0 ? "default" : "secondary"}
                  >
                    {availableCopies} of {totalCopies} available
                  </Badge>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedBook(book)}
                      >
                        View
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-lg">
                      <DialogHeader>
                        <DialogTitle>{book.title}</DialogTitle>
                        <DialogDescription>
                          {book.authors?.map((a) => a.name).join(", ")}
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="aspect-3/4 max-h-48 bg-muted rounded-lg flex items-center justify-center overflow-hidden">
                          {book.coverImage ? (
                            <Image
                              src={book.coverImage}
                              alt={book.title}
                              width={200}
                              height={300}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <BookOpen className="w-16 h-16 text-muted-foreground" />
                          )}
                        </div>
                        {book.description && (
                          <p className="text-sm text-muted-foreground">
                            {book.description}
                          </p>
                        )}
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          {book.isbn && (
                            <div>
                              <span className="font-medium">ISBN:</span>{" "}
                              {book.isbn}
                            </div>
                          )}
                          {book.publicationDate && (
                            <div>
                              <span className="font-medium">Published:</span>{" "}
                              {new Date(book.publicationDate).getFullYear()}
                            </div>
                          )}
                          <div>
                            <span className="font-medium">Available:</span>{" "}
                            {availableCopies} of {totalCopies}
                          </div>
                        </div>
                        {book.genres && book.genres.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {book.genres.map((genre) => (
                              <Badge key={genre.id} variant="outline">
                                {genre.name}
                              </Badge>
                            ))}
                          </div>
                        )}
                        {availableCopies > 0 ? (
                          <Button
                            className="w-full"
                            disabled={actionLoading}
                            onClick={() => handleBorrow(book)}
                          >
                            {actionLoading ? (
                              <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Processing...
                              </>
                            ) : (
                              <>
                                <BookOpen className="w-4 h-4 mr-2" />
                                Borrow This Book
                              </>
                            )}
                          </Button>
                        ) : totalCopies > 0 ? (
                          <Button
                            className="w-full"
                            variant="secondary"
                            disabled={actionLoading}
                            onClick={() => handleReserve(book)}
                          >
                            {actionLoading ? (
                              <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Processing...
                              </>
                            ) : (
                              <>
                                <BookMarked className="w-4 h-4 mr-2" />
                                Reserve (Get Notified)
                              </>
                            )}
                          </Button>
                        ) : (
                          <Button className="w-full" disabled>
                            No Copies Available
                          </Button>
                        )}
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {filteredBooks.length === 0 && (
        <div className="text-center py-12">
          <BookOpen className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium">No books found</h3>
          <p className="text-muted-foreground">
            Try adjusting your search or filter criteria
          </p>
        </div>
      )}
    </div>
  );
}
