import { createFileRoute } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { authClient } from '@/lib/auth-client'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { Loader2, Monitor, Smartphone, ShieldCheck, Laptop, Globe } from "lucide-react"
import { UAParser } from "ua-parser-js"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator" 

export const Route = createFileRoute('/dashboard/settings')({
  component: RouteComponent,
})

function RouteComponent() {
  const { data: session, isPending: isSessionLoading } = authClient.useSession()
  
  // States for Profile
  const [name, setName] = useState("")
  const [newEmail, setNewEmail] = useState("")
  
  // States for Sessions
  const [activeSessions, setActiveSessions] = useState<any[]>([])
  const [isSessionsLoading, setIsSessionsLoading] = useState(true)
  
  // Loading states for actions
  const [isLoadingName, setIsLoadingName] = useState(false)
  const [isLoadingEmail, setIsLoadingEmail] = useState(false)
  const [isRevoking, setIsRevoking] = useState(false)

  // Initialize data
  useEffect(() => {
    if (session?.user) {
      setName(session.user.name || "")
    }
    fetchSessions()
  }, [session])

  const fetchSessions = async () => {
    try {
      const { data } = await authClient.listSessions()
      if (data) {
        const enhanced = data.map((s: any) => {
          const parser = new UAParser(s.userAgent || "")
          return {
            ...s,
            browser: parser.getBrowser().name || "Unknown Browser",
            os: parser.getOS().name || "Unknown OS",
            device: parser.getDevice().type === "mobile" ? "Mobile" : "Desktop",
          }
        })
        setActiveSessions(enhanced)
      }
    } catch (err) {
      console.error("Failed to fetch sessions", err)
    } finally {
      setIsSessionsLoading(false)
    }
  }

  const handleUpdateName = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoadingName(true)
    const { error } = await authClient.updateUser({ name })
    if (error) {
      toast.error(error.message || "Failed to update name")
    } else {
      toast.success("Name updated successfully")
    }
    setIsLoadingName(false)
  }

  const handleChangeEmail = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoadingEmail(true)
    const { error } = await authClient.changeEmail({
      newEmail: newEmail,
      callbackURL: "/dashboard/settings",
    })

    if (error) {
      toast.error(error.message || "Failed to update email")
    } else {
      toast.success("Email Updated Successfully! " + newEmail)
      setNewEmail("")
    }
    setIsLoadingEmail(false)
  }

  const handleRevokeOtherSessions = async () => {
    setIsRevoking(true)
    const { error } = await authClient.revokeOtherSessions()
    if (error) {
      toast.error(error.message || "Failed to revoke sessions")
    } else {
      toast.success("All other sessions logged out")
      fetchSessions() 
    }
    setIsRevoking(false)
  }

  const getDeviceIcon = (deviceType: string) => {
    switch (deviceType) {
      case "Mobile": return <Smartphone className="h-5 w-5" />;
      case "Desktop": return <Monitor className="h-5 w-5" />;
      default: return <Laptop className="h-5 w-5" />;
    }
  }

  if (isSessionLoading) {
    return (
      <div className="flex flex-col gap-6 p-4 md:p-8 max-w-5xl w-full">
        <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-96" />
        </div>
        <div className="grid gap-6 md:grid-cols-2">
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-64 w-full" />
        </div>
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6 p-4 md:p-8 max-w-5xl w-full">
      {/* Header Section */}
      <div className="space-y-0.5">
        <h2 className="text-2xl font-bold tracking-tight">Settings</h2>
        <p className="text-muted-foreground">
          Manage your account settings and set e-mail preferences.
        </p>
      </div>
      
      <Separator className="my-2" />

      {/* Main Content Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2">
        
        {/* Profile Name Card */}
        <Card className="flex flex-col justify-between">
          <CardHeader>
            <CardTitle>Display Name</CardTitle>
            <CardDescription>
              Please enter your full name, or a display name you are comfortable with.
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleUpdateName} className="flex-1 flex flex-col">
            <CardContent className="flex-1">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  className="max-w-md"
                />
              </div>
            </CardContent>
            <CardFooter className="border-t bg-muted/20 px-6 py-4">
              <Button disabled={isLoadingName || name === session?.user?.name}>
                {isLoadingName && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save Changes
              </Button>
            </CardFooter>
          </form>
        </Card>

        {/* Email Card */}
        <Card className="flex flex-col justify-between">
          <CardHeader>
            <CardTitle>Email Address</CardTitle>
            <CardDescription>
                This is the email address you use to log in. Changing this will require re-verification.
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleChangeEmail} className="flex-1 flex flex-col">
            <CardContent className="space-y-4 flex-1">
              <div className="space-y-2">
                <Label>Current Email</Label>
                <div className="flex h-10 w-full items-center rounded-md border border-input bg-muted px-3 py-2 text-sm text-muted-foreground opacity-100">
                    <ShieldCheck className="mr-2 h-4 w-4" />
                    {session?.user?.email}
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-email">New Email</Label>
                <Input
                  id="new-email"
                  type="email"
                  required
                  placeholder="Enter new email address"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                />
              </div>
            </CardContent>
            <CardFooter className="border-t bg-muted/20 px-6 py-4">
              <Button type="submit" disabled={isLoadingEmail || !newEmail || newEmail === session?.user?.email}>
                {isLoadingEmail && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Update Email
              </Button>
            </CardFooter>
          </form>
        </Card>

        {/* Sessions Management Card - Full Width */}
        <Card className="md:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
                <div className="space-y-1">
                    <CardTitle>Active Sessions</CardTitle>
                    <CardDescription>
                        Manage the devices where your account is currently logged in.
                    </CardDescription>
                </div>
                <Button 
                    variant="outline" 
                    size="sm"
                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                    onClick={handleRevokeOtherSessions}
                    disabled={isRevoking || activeSessions.length <= 1}
                >
                    {isRevoking ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ShieldCheck className="mr-2 h-4 w-4" />}
                    Revoke Other Sessions
                </Button>
            </div>
          </CardHeader>
          <CardContent>
            {isSessionsLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-16 w-full rounded-lg" />
                <Skeleton className="h-16 w-full rounded-lg" />
              </div>
            ) : (
              <div className="space-y-4">
                {activeSessions.map((s) => {
                  const isCurrent = s.id === session?.session?.id
                  return (
                    <div 
                        key={s.id} 
                        className={`flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 border rounded-xl transition-colors ${
                            isCurrent ? "bg-accent/40 border-primary/20" : "bg-card hover:bg-muted/40"
                        }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`p-3 rounded-full ${isCurrent ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>
                          {getDeviceIcon(s.device)}
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-medium leading-none">
                                {s.browser} on {s.os}
                            </p>
                            {isCurrent && (
                              <Badge variant="default" className="text-[10px] h-5 px-1.5">
                                Current Device
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Globe className="h-3 w-3" />
                            <span>{s.ipAddress}</span>
                            <span>•</span>
                            <span>Last active: {new Date(s.updatedAt || s.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                      
                      {!isCurrent && (
                          <div className="mt-4 sm:mt-0 pl-14 sm:pl-0">
                             <div className="text-xs text-muted-foreground">
                                Active since {new Date(s.createdAt).toLocaleDateString()}
                             </div>
                          </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}