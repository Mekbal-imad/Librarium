"use client";

import { useState } from "react";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { BookOpen, Clock, Users, Database, Bell } from "lucide-react";

export function SettingsPage() {
  const [policies, setPolicies] = useState({
    loanPeriod: 14,
    maxBooks: 5,
    finePerDay: 0.5,
    renewalLimit: 2,
  });

  const [hours, setHours] = useState({
    monday: { open: "08:00", close: "18:00" },
    tuesday: { open: "08:00", close: "18:00" },
    wednesday: { open: "08:00", close: "18:00" },
    thursday: { open: "08:00", close: "18:00" },
    friday: { open: "08:00", close: "18:00" },
    saturday: { open: "10:00", close: "16:00" },
    sunday: { open: "CLOSED", close: "CLOSED" },
  });

  const [notifications, setNotifications] = useState({
    dueDateReminder: true,
    overdueAlert: true,
    newMember: true,
    approvalQueue: true,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">System Settings</h1>
        <p className="text-muted-foreground mt-1">
          Configure library policies, operating hours, and system preferences.
        </p>
      </div>

      <Tabs defaultValue="policies" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="policies" className="gap-2">
            <BookOpen className="w-4 h-4" />
            <span className="hidden sm:inline">Policies</span>
          </TabsTrigger>
          <TabsTrigger value="hours" className="gap-2">
            <Clock className="w-4 h-4" />
            <span className="hidden sm:inline">Hours</span>
          </TabsTrigger>
          <TabsTrigger value="notifications" className="gap-2">
            <Bell className="w-4 h-4" />
            <span className="hidden sm:inline">Alerts</span>
          </TabsTrigger>
          <TabsTrigger value="roles" className="gap-2">
            <Users className="w-4 h-4" />
            <span className="hidden sm:inline">Roles</span>
          </TabsTrigger>
          <TabsTrigger value="maintenance" className="gap-2">
            <Database className="w-4 h-4" />
            <span className="hidden sm:inline">Maintenance</span>
          </TabsTrigger>
        </TabsList>

        {/* Library Policies */}
        <TabsContent value="policies" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Library Policies</CardTitle>
              <CardDescription>
                Configure default loan periods, fine rates, and circulation
                rules
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="loan-period">
                    Default Loan Period (days)
                  </Label>
                  <Input
                    id="loan-period"
                    type="number"
                    value={policies.loanPeriod}
                    onChange={(e) =>
                      setPolicies({
                        ...policies,
                        loanPeriod: Number.parseInt(e.target.value),
                      })
                    }
                    min="1"
                    max="90"
                  />
                  <p className="text-xs text-muted-foreground">
                    Maximum number of days a book can be borrowed
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="max-books">Maximum Books Per User</Label>
                  <Input
                    id="max-books"
                    type="number"
                    value={policies.maxBooks}
                    onChange={(e) =>
                      setPolicies({
                        ...policies,
                        maxBooks: Number.parseInt(e.target.value),
                      })
                    }
                    min="1"
                    max="20"
                  />
                  <p className="text-xs text-muted-foreground">
                    Maximum books a member can borrow at once
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="fine-rate">Fine Per Day (USD)</Label>
                  <Input
                    id="fine-rate"
                    type="number"
                    value={policies.finePerDay}
                    onChange={(e) =>
                      setPolicies({
                        ...policies,
                        finePerDay: Number.parseFloat(e.target.value),
                      })
                    }
                    min="0"
                    max="10"
                    step="0.05"
                  />
                  <p className="text-xs text-muted-foreground">
                    Fine charged per day for overdue books
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="renewal-limit">Renewal Limit</Label>
                  <Input
                    id="renewal-limit"
                    type="number"
                    value={policies.renewalLimit}
                    onChange={(e) =>
                      setPolicies({
                        ...policies,
                        renewalLimit: Number.parseInt(e.target.value),
                      })
                    }
                    min="0"
                    max="5"
                  />
                  <p className="text-xs text-muted-foreground">
                    Number of times a book can be renewed
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-border">
                <Button>Save Policy Changes</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Operating Hours */}
        <TabsContent value="hours" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Operating Hours</CardTitle>
              <CardDescription>
                Set library opening and closing times for each day
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                {Object.entries(hours).map(([day, time]) => (
                  <div
                    key={day}
                    className="flex items-end gap-4 pb-4 border-b border-border last:border-0"
                  >
                    <div className="flex-1">
                      <Label className="capitalize">{day}</Label>
                    </div>
                    <div className="flex items-end gap-2">
                      <div>
                        <Label htmlFor={`open-${day}`} className="text-xs">
                          Opening
                        </Label>
                        <Input
                          id={`open-${day}`}
                          type="time"
                          value={time.open}
                          onChange={(e) =>
                            setHours({
                              ...hours,
                              [day]: { ...time, open: e.target.value },
                            })
                          }
                          disabled={time.open === "CLOSED"}
                          className="w-24"
                        />
                      </div>
                      <div>
                        <Label htmlFor={`close-${day}`} className="text-xs">
                          Closing
                        </Label>
                        <Input
                          id={`close-${day}`}
                          type="time"
                          value={time.close}
                          onChange={(e) =>
                            setHours({
                              ...hours,
                              [day]: { ...time, close: e.target.value },
                            })
                          }
                          disabled={time.close === "CLOSED"}
                          className="w-24"
                        />
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          const isClosed = time.open === "CLOSED";
                          setHours({
                            ...hours,
                            [day]: {
                              open: isClosed ? "08:00" : "CLOSED",
                              close: isClosed ? "18:00" : "CLOSED",
                            },
                          });
                        }}
                      >
                        {time.open === "CLOSED" ? "Open" : "Close"}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-border">
                <Button>Save Operating Hours</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications & Alerts */}
        <TabsContent value="notifications" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Email Notifications</CardTitle>
              <CardDescription>
                Configure automated email alerts and reminders
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-lg border border-border">
                  <div>
                    <p className="font-medium">Due Date Reminders</p>
                    <p className="text-sm text-muted-foreground">
                      Send reminder 3 days before due date
                    </p>
                  </div>
                  <Switch
                    checked={notifications.dueDateReminder}
                    onCheckedChange={(checked) =>
                      setNotifications({
                        ...notifications,
                        dueDateReminder: checked,
                      })
                    }
                  />
                </div>

                <div className="flex items-center justify-between p-4 rounded-lg border border-border">
                  <div>
                    <p className="font-medium">Overdue Alerts</p>
                    <p className="text-sm text-muted-foreground">
                      Send daily alert for overdue books
                    </p>
                  </div>
                  <Switch
                    checked={notifications.overdueAlert}
                    onCheckedChange={(checked) =>
                      setNotifications({
                        ...notifications,
                        overdueAlert: checked,
                      })
                    }
                  />
                </div>

                <div className="flex items-center justify-between p-4 rounded-lg border border-border">
                  <div>
                    <p className="font-medium">New Member Registration</p>
                    <p className="text-sm text-muted-foreground">
                      Notify admin of new member signups
                    </p>
                  </div>
                  <Switch
                    checked={notifications.newMember}
                    onCheckedChange={(checked) =>
                      setNotifications({ ...notifications, newMember: checked })
                    }
                  />
                </div>

                <div className="flex items-center justify-between p-4 rounded-lg border border-border">
                  <div>
                    <p className="font-medium">Approval Queue Alerts</p>
                    <p className="text-sm text-muted-foreground">
                      Notify when approval requests are pending
                    </p>
                  </div>
                  <Switch
                    checked={notifications.approvalQueue}
                    onCheckedChange={(checked) =>
                      setNotifications({
                        ...notifications,
                        approvalQueue: checked,
                      })
                    }
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-border space-y-4">
                <div>
                  <Label htmlFor="email-template">
                    Email Template Customization
                  </Label>
                  <Textarea
                    id="email-template"
                    placeholder="Enter your custom email template..."
                    rows={6}
                    className="mt-2"
                  />
                </div>
                <Button>Save Notification Settings</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* User Roles & Permissions */}
        <TabsContent value="roles" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>User Roles & Permissions</CardTitle>
              <CardDescription>
                Define access levels and permissions for different user roles
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                {["admin", "librarian", "staff"].map((role) => (
                  <div
                    key={role}
                    className="p-4 rounded-lg border border-border space-y-3"
                  >
                    <h4 className="font-medium capitalize">{role} Role</h4>
                    <div className="space-y-2 ml-4">
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id={`${role}-books`}
                          defaultChecked
                          className="w-4 h-4"
                        />
                        <label
                          htmlFor={`${role}-books`}
                          className="text-sm cursor-pointer"
                        >
                          Manage Books
                        </label>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id={`${role}-members`}
                          defaultChecked
                          className="w-4 h-4"
                        />
                        <label
                          htmlFor={`${role}-members`}
                          className="text-sm cursor-pointer"
                        >
                          Manage Members
                        </label>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id={`${role}-circulation`}
                          defaultChecked
                          className="w-4 h-4"
                        />
                        <label
                          htmlFor={`${role}-circulation`}
                          className="text-sm cursor-pointer"
                        >
                          Circulation Control
                        </label>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id={`${role}-reports`}
                          defaultChecked={role === "admin"}
                          className="w-4 h-4"
                        />
                        <label
                          htmlFor={`${role}-reports`}
                          className="text-sm cursor-pointer"
                        >
                          View Reports
                        </label>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id={`${role}-settings`}
                          defaultChecked={role === "admin"}
                          className="w-4 h-4"
                        />
                        <label
                          htmlFor={`${role}-settings`}
                          className="text-sm cursor-pointer"
                        >
                          Access Settings
                        </label>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-border">
                <Button>Save Role Permissions</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Backup & Maintenance */}
        <TabsContent value="maintenance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Backup & Maintenance</CardTitle>
              <CardDescription>
                System backup and maintenance operations
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="p-4 rounded-lg bg-muted/50 border border-border">
                  <h4 className="font-medium mb-2">Last Backup</h4>
                  <p className="text-sm text-muted-foreground">
                    2024-11-07 at 02:30 AM
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="backup-frequency">Backup Frequency</Label>
                  <Select defaultValue="daily">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="hourly">Hourly</SelectItem>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="retention">Backup Retention (days)</Label>
                  <Input
                    id="retention"
                    type="number"
                    defaultValue="30"
                    min="7"
                    max="365"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-border space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <Button variant="outline">Manual Backup</Button>
                  <Button variant="outline">Download Backup</Button>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Button
                    variant="outline"
                    className="text-destructive hover:text-destructive bg-transparent"
                  >
                    Clear Cache
                  </Button>
                  <Button
                    variant="outline"
                    className="text-destructive hover:text-destructive bg-transparent"
                  >
                    View Logs
                  </Button>
                </div>
              </div>

              <div className="pt-4 border-t border-border">
                <Button>Save Maintenance Settings</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
