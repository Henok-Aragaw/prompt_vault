import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/dashboard/feed')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Comming Soon</div>
}
