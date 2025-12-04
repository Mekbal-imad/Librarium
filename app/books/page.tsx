"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SearchInputWithSuggestions } from "@/components/ui/search-input-with-suggestions";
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
import { BookOpen, Filter, Loader2, LogIn } from "lucide-react";
import {
  booksApi,
  genresApi,
  type Resource,
  type Genre,
  type Author,
  type Item,
} from "@/lib/api";
import { toast } from "sonner";
import Image from "next/image";

function BooksPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [books, setBooks] = useState<Resource[]>([]);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGenre, setSelectedGenre] = useState<string>("all");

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
          booksApi.getAll({ limit: 100 }),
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

  const handleSignInPrompt = () => {
    router.push("/auth/login");
  };

  const filteredBooks = books.filter((book) => {
    const matchesSearch =
      book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.authors?.some((a: Author) =>
        a.name.toLowerCase().includes(searchQuery.toLowerCase())
      ) ||
      book.isbn?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesGenre =
      selectedGenre === "all" ||
      book.genres?.some((g: Genre) => g.id === selectedGenre);
    return matchesSearch && matchesGenre;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        <span className="ml-2 text-muted-foreground">Loading catalog...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-8 space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            Browse Our Collection
          </h1>
          <p className="text-muted-foreground mt-1">
            Explore thousands of books in our library
          </p>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <div className="relative border rounded-lg">
              <SearchInputWithSuggestions
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Search by title, author, or ISBN..."
                showIcon={true}
              />
            </div>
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredBooks.map((book) => {
            const availableCopies =
              book.items?.filter((i: Item) => i.status === "available")
                .length || 0;
            const totalCopies = book.items?.length || 0;

            function setSelectedBook(book: Resource): void {
              throw new Error("Function not implemented.");
            }

            return (
              <Card
                key={book.id}
                className="overflow-hidden hover:shadow-lg transition-shadow flex flex-col h-[420px]"
              >
                <div className="h-[250px] bg-muted flex items-center justify-center shrink-0">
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
                <CardContent className="p-4 flex flex-col grow">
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
                          <Button
                            className="w-full"
                            onClick={handleSignInPrompt}
                          >
                            <LogIn className="w-4 h-4 mr-2" />
                            Sign In to Borrow
                          </Button>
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
    </div>
  );
}

export default function PublicBooksPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center h-screen">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          <span className="ml-2 text-muted-foreground">Loading...</span>
        </div>
      }
    >
      <BooksPageContent />
    </Suspense>
  );
}
