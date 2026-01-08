import { createFileRoute } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { getMyPrompts } from '@/server/functions'
import { PromptCard } from '@/components/PromptCard'
import { Star, Loader2 } from 'lucide-react'

export const Route = createFileRoute('/dashboard/favorites')({
  component: FavoritesPage,
})

function FavoritesPage() {
  const { data: prompts, isLoading } = useQuery({ 
      queryKey: ['prompts'], 
      queryFn: () => getMyPrompts({ data: "" }) 
  });

  const favs = prompts?.filter(p => p.isFavorite) || [];

  return (
    <div className="min-h-screen bg-background">
      {/* Header Section */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-foreground/5 flex items-center justify-center">
                <Star className="h-5 w-5 text-foreground" />
              </div>
              <h1 className="text-2xl font-semibold tracking-tight">Favorites</h1>
            </div>
            
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">
                Your curated collection of 
              </span>
              <span className="inline-flex items-center justify-center rounded-full bg-foreground/10 px-2.5 py-0.5 text-sm font-medium text-foreground">
                {favs.length}
              </span>
              <span className="text-sm text-muted-foreground">
                best prompts
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-32 gap-4">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Loading favorites...</p>
          </div>
        ) : (
          <>
            {favs.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-32 text-center">
                <div className="h-16 w-16 rounded-2xl bg-muted/50 flex items-center justify-center mb-4">
                  <Star className="h-8 w-8 text-muted-foreground/40" />
                </div>
                <h3 className="text-lg font-medium mb-2">No favorites yet</h3>
                <p className="text-sm text-muted-foreground max-w-sm">
                  Mark your best prompts as favorites to find them quickly here.
                </p>
              </div>
            ) : (
              <div className="columns-1 md:columns-2 xl:columns-3 gap-6 space-y-6">
                {favs.map((prompt) => (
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