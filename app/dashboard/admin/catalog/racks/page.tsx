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
import { Plus, Loader2, Archive } from "lucide-react";
import { racksApi, type Rack } from "@/lib/api";
import { toast } from "sonner";

export default function RacksPage() {
  const [racks, setRacks] = useState<Rack[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [newRack, setNewRack] = useState({ identifier: "", description: "" });
  const [dialogOpen, setDialogOpen] = useState(false);

  const fetchRacks = async () => {
    try {
      setLoading(true);
      const response = await racksApi.getAll();
      setRacks(response.data);
    } catch (error) {
      console.error("Error fetching racks:", error);
      toast.error("Failed to load racks");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRacks();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRack.identifier.trim()) {
      toast.error("Rack identifier is required");
      return;
    }

    setCreating(true);
    try {
      await racksApi.create({
        identifier: newRack.identifier,
        description: newRack.description || undefined,
      });
      toast.success("Rack created successfully");
      setNewRack({ identifier: "", description: "" });
      setDialogOpen(false);
      fetchRacks();
    } catch (error) {
      console.error("Error creating rack:", error);
      toast.error("Failed to create rack");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Rack / Shelf Locations
          </h1>
          <p className="text-muted-foreground">Manage book storage locations</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Add Rack
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Rack/Shelf</DialogTitle>
              <DialogDescription>
                Create a new storage location for books
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="identifier">Rack Identifier</Label>
                <Input
                  id="identifier"
                  placeholder="e.g., A1-S1, B2-S3"
                  value={newRack.identifier}
                  onChange={(e) =>
                    setNewRack((prev) => ({
                      ...prev,
                      identifier: e.target.value,
                    }))
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description (optional)</Label>
                <Textarea
                  id="description"
                  placeholder="e.g., Fiction section, first floor..."
                  value={newRack.description}
                  onChange={(e) =>
                    setNewRack((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  rows={2}
                />
              </div>
              <div className="flex gap-3 pt-4">
                <Button type="submit" disabled={creating} className="flex-1">
                  {creating ? "Creating..." : "Create Rack"}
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
            <Archive className="w-5 h-5" />
            All Rack Locations
          </CardTitle>
          <CardDescription>
            {racks.length} rack{racks.length !== 1 ? "s" : ""} in the system
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
              <span className="ml-2 text-muted-foreground">
                Loading racks...
              </span>
            </div>
          ) : (
            <div className="rounded-lg border border-border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Identifier</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead className="text-right">Items</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {racks.length > 0 ? (
                    racks.map((rack) => (
                      <TableRow key={rack.id}>
                        <TableCell className="font-medium font-mono">
                          {rack.identifier}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {rack.description || "-"}
                        </TableCell>
                        <TableCell className="text-right">
                          {rack._count?.items || 0}
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={3}
                        className="text-center text-muted-foreground py-8"
                      >
                        No racks found. Create one to get started.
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
