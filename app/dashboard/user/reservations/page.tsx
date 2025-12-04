"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Clock,
  Calendar,
  AlertCircle,
  CheckCircle,
  Loader2,
  X,
  BookMarked,
} from "lucide-react";
import { reservationsApi, type Reservation } from "@/lib/api";
import { useSession } from "@/components/session-provider";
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
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function MyReservationsPage() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const session = useSession();

  const fetchReservations = useCallback(async () => {
    if (!session?.user?.id) return;

    try {
      setLoading(true);
      const response = await reservationsApi.getAll({
        userId: session.user.id,
        limit: 50,
      });
      setReservations(response.data);
    } catch (error) {
      console.error("Error fetching reservations:", error);
      toast.error("Failed to load your reservations");
    } finally {
      setLoading(false);
    }
  }, [session?.user?.id]);

  useEffect(() => {
    if (session?.user?.id) {
      fetchReservations();
    }
  }, [session?.user?.id, fetchReservations]);

  const handleCancelReservation = async (reservationId: string) => {
    try {
      setCancellingId(reservationId);
      await reservationsApi.updateStatus(reservationId, "cancelled");
      toast.success("Reservation cancelled successfully");
      fetchReservations();
    } catch (error) {
      console.error("Error cancelling reservation:", error);
      toast.error("Failed to cancel reservation");
    } finally {
      setCancellingId(null);
    }
  };

  const pendingReservations = reservations.filter(
    (r) => r.status === "pending"
  );
  const completedReservations = reservations.filter(
    (r) =>
      r.status === "fulfilled" ||
      r.status === "cancelled" ||
      r.status === "expired"
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        <span className="ml-2 text-muted-foreground">
          Loading your reservations...
        </span>
      </div>
    );
  }

  const getStatusBadge = (status: Reservation["status"]) => {
    switch (status) {
      case "pending":
        return (
          <Badge variant="secondary" className="gap-1">
            <Clock className="w-3 h-3" />
            Pending
          </Badge>
        );
      case "fulfilled":
        return (
          <Badge variant="outline" className="gap-1">
            <CheckCircle className="w-3 h-3" />
            Fulfilled
          </Badge>
        );
      case "cancelled":
        return (
          <Badge variant="destructive" className="gap-1">
            <X className="w-3 h-3" />
            Cancelled
          </Badge>
        );
      case "expired":
        return (
          <Badge variant="outline" className="gap-1 text-amber-600">
            <AlertCircle className="w-3 h-3" />
            Expired
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const renderReservationCard = (reservation: Reservation) => {
    const requestDate = new Date(reservation.requestDate);
    const expiryDate = new Date(reservation.expiryDate);
    const isExpiringSoon =
      reservation.status === "pending" &&
      expiryDate.getTime() - Date.now() < 2 * 24 * 60 * 60 * 1000; // 2 days

    return (
      <div
        key={reservation.id}
        className="flex items-center justify-between p-4 rounded-lg border"
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-16 bg-muted rounded flex items-center justify-center">
            <BookMarked className="w-6 h-6 text-muted-foreground" />
          </div>
          <div>
            <p className="font-medium">
              {reservation.resource?.title || "Unknown Book"}
            </p>
            <p className="text-sm text-muted-foreground">
              {reservation.resource?.authors?.map((a) => a.name).join(", ") ||
                "Unknown Author"}
            </p>
            <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                Reserved: {requestDate.toLocaleDateString()}
              </span>
              {reservation.status === "pending" && (
                <span
                  className={`flex items-center gap-1 ${
                    isExpiringSoon ? "text-amber-600" : ""
                  }`}
                >
                  <AlertCircle className="w-3 h-3" />
                  Expires: {expiryDate.toLocaleDateString()}
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {getStatusBadge(reservation.status)}
          {reservation.status === "pending" && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={cancellingId === reservation.id}
                >
                  {cancellingId === reservation.id ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    "Cancel"
                  )}
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Cancel Reservation</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to cancel your reservation for &quot;
                    {reservation.resource?.title || "this book"}&quot;? This
                    action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>No, keep it</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => handleCancelReservation(reservation.id)}
                  >
                    Yes, cancel reservation
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">My Reservations</h1>
        <p className="text-muted-foreground mt-1">
          Track your book reservations
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Clock className="w-4 h-4" />
              Pending
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{pendingReservations.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <BookMarked className="w-4 h-4" />
              Total Reservations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{reservations.length}</p>
          </CardContent>
        </Card>
      </div>

      {/* Reservations Tabs */}
      <Tabs defaultValue="pending" className="space-y-4">
        <TabsList>
          <TabsTrigger value="pending" className="gap-2">
            <Clock className="w-4 h-4" />
            Pending ({pendingReservations.length})
          </TabsTrigger>
          <TabsTrigger value="history" className="gap-2">
            <BookMarked className="w-4 h-4" />
            History ({completedReservations.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending">
          <Card>
            <CardHeader>
              <CardTitle>Pending Reservations</CardTitle>
              <CardDescription>
                Books you&apos;re waiting for to become available
              </CardDescription>
            </CardHeader>
            <CardContent>
              {pendingReservations.length > 0 ? (
                <div className="space-y-3">
                  {pendingReservations.map(renderReservationCard)}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Clock className="w-12 h-12 mx-auto text-muted-foreground mb-2" />
                  <p className="text-muted-foreground">
                    You don&apos;t have any pending reservations
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history">
          <Card>
            <CardHeader>
              <CardTitle>Reservation History</CardTitle>
              <CardDescription>
                Your past reservations (fulfilled, cancelled, or expired)
              </CardDescription>
            </CardHeader>
            <CardContent>
              {completedReservations.length > 0 ? (
                <div className="space-y-3">
                  {completedReservations.map(renderReservationCard)}
                </div>
              ) : (
                <div className="text-center py-8">
                  <BookMarked className="w-12 h-12 mx-auto text-muted-foreground mb-2" />
                  <p className="text-muted-foreground">
                    No reservation history
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
