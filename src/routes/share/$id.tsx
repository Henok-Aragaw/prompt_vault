import { createFileRoute } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { db } from 'db/drizzle'
import { prompts} from 'db/schema' 
import { eq, and } from 'drizzle-orm'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Copy, Sparkles, ArrowRight, LayoutTemplate } from 'lucide-react'
import { toast } from 'sonner'
import { Link } from '@tanstack/react-router'
import { notFound } from '@tanstack/react-router'

// Server Function to fetch data
const getPublicPrompt = createServerFn()
  .inputValidator((id: string) => id)
  .handler(async ({ data: id }) => {
    const prompt = await db.query.prompts.findFirst({
      where: and(eq(prompts.id, id), eq(prompts.isPublic, true)),
      with: {
        author: true 
      }
    })
    
    if (!prompt) {
      throw notFound()
    }
    return prompt
  })

export const Route = createFileRoute('/share/$id')({
  loader: async ({ params }) => await getPublicPrompt({ data: params.id }),
  component: PublicPromptPage,
  notFoundComponent: () => (
    <div className="flex flex-col items-center justify-center min-h-screen gap-4 text-center p-4">
      <h1 className="text-2xl font-bold">Prompt Not Found</h1>
      <p className="text-muted-foreground">This prompt is either private, deleted, or the link is incorrect.</p>
      <Button asChild>
        <Link to="/">Go Home</Link>
      </Button>
    </div>
  )
})

function PublicPromptPage() {
  const prompt = Route.useLoaderData()

  const score = prompt.aiScore ?? 0
  const scoreColor = score >= 8 ? "text-emerald-600 border-emerald-200 bg-emerald-50" 
    : score >= 5 ? "text-amber-600 border-amber-200 bg-amber-50" 
    : "text-red-600 border-red-200 bg-red-50"

  return (
    <div className="min-h-screen bg-muted/10 flex flex-col relative">
      
      <header className="w-full border-b bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container max-w-5xl mx-auto h-14 flex items-center justify-between px-4">
          <div className="font-bold flex items-center gap-2">
            <LayoutTemplate className="w-5 h-5" />
            <span>PromptVault</span>
          </div>
          <Button size="sm" asChild>
            <Link to="/">
              Create your own <ArrowRight className="ml-2 w-4 h-4" />
            </Link>
          </Button>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 md:p-12">
        <div className="max-w-3xl w-full space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          
          {/* Header Section */}
          <div className="space-y-4 text-center md:text-left">
            <div className="flex flex-col md:flex-row md:items-center gap-3 justify-between">
              <div className="flex items-center gap-3 justify-center md:justify-start">
                <Badge variant="outline" className="border-primary/20 text-primary">
                  Shared Template
                </Badge>

                {prompt.author && (
                   <span className="text-sm text-muted-foreground">
                     by <span className="font-medium text-foreground">{prompt.author.name || prompt.author.email}</span>
                   </span>
                )}
              </div>

              {/* AI Score Badge */}
              <div className={`mx-auto md:mx-0 inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-sm font-medium ${scoreColor}`}>
                <Sparkles className="w-4 h-4" />
                <span>AI Score: {score}/10</span>
              </div>
            </div>

            <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-foreground leading-tight">
              {prompt.title}
            </h1>

            <div className="flex flex-wrap gap-2 justify-center md:justify-start">
              {prompt.tags?.map(tag => (
                <Badge key={tag} variant="secondary" className="px-3 py-1 text-sm">#{tag}</Badge>
              ))}
            </div>
          </div>

          {/* Main Content Card */}
          <div className="relative group rounded-xl border bg-card text-card-foreground shadow-xl overflow-hidden">
            {/* Copy Button Overlay */}
            <div className="absolute top-4 right-4 z-10 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
              <Button 
                size="sm" 
                variant="outline"
                className="bg-background/80 backdrop-blur hover:bg-background shadow-sm"
                onClick={() => {
                  navigator.clipboard.writeText(prompt.content)
                  toast.success("Copied to clipboard")
                }}
              >
                <Copy className="mr-2 h-4 w-4" /> Copy
              </Button>
            </div>

            {/* Prompt Text */}
            <div className="p-6 md:p-10 font-mono text-sm md:text-base leading-relaxed whitespace-pre-wrap bg-gradient-to-br from-muted/30 to-muted/10 min-h-[200px]">
              {prompt.content}
            </div>
          </div>

          {/* Footer CTA */}
          <div className="text-center pt-8 border-t">
            <p className="text-muted-foreground mb-4">
              Want to improve this prompt using AI?
            </p>
            <Button size="lg" variant="outline" className="gap-2" asChild>
              <Link to="/">
                <Sparkles className="w-4 h-4 text-amber-500" />
                Optimize in App
              </Link>
            </Button>
          </div>

        </div>
      </main>
    </div>
  )
}