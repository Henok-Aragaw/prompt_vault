// 1. Import signOut and useRouter
import { Button } from '@/components/ui/button';
import { useSession, signOut } from '../lib/auth-client'
import { authMiddleware } from '@/middleware'
import { createFileRoute, useRouter } from '@tanstack/react-router'

export const Route = createFileRoute('/dashboard')({
  component: RouteComponent,
  server: {
    middleware: [authMiddleware]
  }
})

function RouteComponent() {
  const { data: session, isPending } = useSession();
  const router = useRouter(); // 2. Initialize the router for navigation

  if (isPending) return <div>Loading...</div>
  
  // 3. Create the logout handler
  const handleLogout = async () => {
    await signOut({
      fetchOptions: {
        onSuccess: () => {
          // Redirect to login or home page after successful logout
          router.navigate({ to: '/login' }) 
        },
      },
    })
  }

  return (
    <div>
      <h1>Welcome</h1>
      <p>{session?.user?.name}</p>
      <p>{session?.user.email}</p>

      {/* 4. Add the Logout Button */}
      <Button 
        onClick={handleLogout}
        style={{ marginTop: '1rem', padding: '8px 16px', cursor: 'pointer' }}
      >
        Sign Out
      </Button>
    </div>
  )
}