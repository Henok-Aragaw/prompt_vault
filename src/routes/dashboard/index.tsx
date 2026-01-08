import { createFileRoute } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { getMyPrompts } from '@/server/functions'
import { PromptCard } from '@/components/PromptCard'
import { PromptForm } from '@/components/PromptForm'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { 
  Plus, 
  Search, 
  Loader2, 
  FileText, 
  LayoutGrid, 
  TrendingUp 
} from 'lucide-react'
import { useState, useMemo } from 'react'

export const Route = createFileRoute('/dashboard/')({
  component: DashboardPage,
})

function DashboardPage() {
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState(false)

  const { data: prompts, isLoading } = useQuery({
    queryKey: ['prompts', search],
    queryFn: () => getMyPrompts({ data: search }),
  })

  const stats = useMemo(() => {
    if (!prompts) return { total: 0, favorites: 0, avgScore: 0 }
    const total = prompts.length
    const favorites = prompts.filter(p => p.isFavorite).length
    const avgScore = total > 0 
      ? (prompts.reduce((acc, curr) => acc + (curr.aiScore || 0), 0) / total).toFixed(1) 
      : 0
    return { total, favorites, avgScore }
  }, [prompts])

  return (
    <div className="min-h-screen bg-background">
      {/* Header Section */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
            {/* Title & Stats */}
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-foreground/5 flex items-center justify-center">
                  <FileText className="h-5 w-5 text-foreground" />
                </div>
                <h1 className="text-2xl font-semibold tracking-tight">Library</h1>
              </div>
              
              <div className="flex gap-6 text-sm">
                <div className="flex flex-col">
                  <span className="text-2xl font-semibold text-foreground">{stats.total}</span>
                  <span className="text-muted-foreground">Total Prompts</span>
                </div>
                <div className="w-px bg-border" />
                <div className="flex flex-col">
                  <span className="text-2xl font-semibold text-foreground">{stats.favorites}</span>
                  <span className="text-muted-foreground">Favorites</span>
                </div>
                <div className="w-px bg-border" />
                <div className="flex flex-col">
                  <span className="text-2xl font-semibold text-foreground flex items-center gap-1">
                    {stats.avgScore}
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  </span>
                  <span className="text-muted-foreground">Avg Score</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3 w-full lg:w-auto">
              <div className="relative flex-1 lg:w-80">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  className="pl-9 h-10 bg-background border-border/50 focus:border-foreground/20 transition-colors"
                  placeholder="Search prompts..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>
                  <Button className="h-10 bg-foreground text-background hover:bg-foreground/90 transition-all duration-200 shadow-sm">
                    <Plus className="mr-2 h-4 w-4" /> New Prompt
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-xl">
                  <DialogHeader>
                    <DialogTitle>Create New Prompt</DialogTitle>
                  </DialogHeader>
                  <PromptForm onSuccess={() => setOpen(false)} />
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-32 gap-4">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Loading your vault...</p>
          </div>
        ) : (
          <>
             {prompts?.length === 0 ? (
               <div className="text-center py-32 border-2 border-dashed border-border/50 rounded-2xl bg-muted/20">
                 <LayoutGrid className="h-12 w-12 mx-auto text-muted-foreground/40 mb-4" />
                 <h3 className="text-lg font-medium mb-2">No prompts found</h3>
                 <p className="text-sm text-muted-foreground">Create your first prompt to get started.</p>
               </div>
             ) : (
               <div className="columns-1 md:columns-2 xl:columns-3 gap-6 space-y-6">
                 {prompts?.map((prompt) => (
                   <div key={prompt.id} className="break-inside-avoid">
                     <PromptCard prompt={prompt} />
                   </div>
                 ))}
               </div>
             )}
          </>
        )}
      </div>
    </div>
  )
}