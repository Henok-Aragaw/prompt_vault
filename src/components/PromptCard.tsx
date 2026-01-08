import { useState } from "react"
import { Prompt } from "db/schema"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { 
  deletePrompt, 
  toggleFavorite, 
  updatePrompt,
  improvePromptDraft // <--- Import this function
} from "@/server/functions"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { 
  Star, 
  Trash2, 
  Copy, 
  Share2, 
  Sparkles, 
  MoreHorizontal, 
  Pencil,
  Loader2,
  Wand2 // <--- Added Wand icon
} from "lucide-react"
import { toast } from "sonner"
import { Link } from "@tanstack/react-router"
import { cn } from "@/lib/utils"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export function PromptCard({ prompt }: { prompt: Prompt }) {
  const queryClient = useQueryClient()
  const [isEditOpen, setIsEditOpen] = useState(false)
  
  const [editForm, setEditForm] = useState({
    title: prompt.title,
    content: prompt.content,
    isPublic: prompt.isPublic ?? false,
  })

  // --- Mutations ---

  const favMutation = useMutation({
    mutationFn: toggleFavorite,
    onMutate: async ({ data }) => {
      await queryClient.cancelQueries({ queryKey: ["prompts"] })
      const previousPrompts = queryClient.getQueryData<Prompt[]>(["prompts"])
      queryClient.setQueryData<Prompt[]>(["prompts"], (old) =>
        old?.map((p) => p.id === data.id ? { ...p, isFavorite: data.isFavorite } : p)
      )
      return { previousPrompts }
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previousPrompts) queryClient.setQueryData(["prompts"], ctx.previousPrompts)
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["prompts"] }),
  })

  const deleteMutation = useMutation({
    mutationFn: deletePrompt,
    onSuccess: () => {
      toast.success("Prompt deleted")
      queryClient.invalidateQueries({ queryKey: ["prompts"] })
    },
  })

  const updateMutation = useMutation({
    mutationFn: updatePrompt,
    onSuccess: () => {
      toast.success("Prompt updated & re-analyzed")
      setIsEditOpen(false)
      queryClient.invalidateQueries({ queryKey: ["prompts"] })
    },
    onError: () => toast.error("Failed to update prompt")
  })

  // --- NEW: Improve Draft Mutation ---
  const improveMutation = useMutation({
    mutationFn: improvePromptDraft,
    onSuccess: (improvedText) => {
      setEditForm((prev) => ({ ...prev, content: improvedText }))
      toast.success("Prompt optimized with CO-STAR framework!")
    },
    onError: () => toast.error("Failed to improve prompt")
  })

  // --- Handlers ---

  const handleCopy = () => {
    navigator.clipboard.writeText(prompt.content)
    toast.success("Copied to clipboard")
  }

  const handleSaveEdit = () => {
    updateMutation.mutate({
      data: {
        id: prompt.id,
        title: editForm.title,
        content: editForm.content,
        isPublic: editForm.isPublic
      }
    })
  }

  // Helper to trigger AI improvement
  const handleAiImprove = (e: React.MouseEvent) => {
    e.preventDefault()
    if (!editForm.content.trim()) {
        toast.error("Enter some text first!")
        return
    }
    improveMutation.mutate({ data: editForm.content })
  }

  // Dynamic Score Logic
  const score = prompt.aiScore ?? 0
  const scoreColor = score >= 8 ? "text-emerald-500 bg-emerald-500/10 border-emerald-500/20" 
    : score >= 5 ? "text-amber-500 bg-amber-500/10 border-amber-500/20" 
    : "text-red-500 bg-red-500/10 border-red-500/20"

  return (
    <>
      <Card className="group relative flex flex-col overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 border-muted/60 bg-card/50 hover:bg-card">
        
        {/* Header */}
        <CardHeader className="p-4 pb-2 space-y-3">
          <div className="flex justify-between items-start gap-2">
            <div className="space-y-1">
              <h3 className="font-bold leading-tight line-clamp-1 group-hover:text-primary transition-colors">
                {prompt.title}
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {prompt.tags?.slice(0, 3).map((tag) => (
                  <Badge
                    key={tag}
                    variant="outline"
                    className="text-[10px] px-1.5 py-0 h-5 font-normal text-muted-foreground border-muted-foreground/20"
                  >
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>

            <div className={cn("flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full border", scoreColor)}>
              <Sparkles className="w-3 h-3" />
              {score}
            </div>
          </div>
        </CardHeader>

        {/* Content Area */}
        <CardContent className="p-4 pt-2 flex-1">
          <div 
            onClick={handleCopy}
            className="relative cursor-pointer rounded-md bg-muted/40 p-3 text-sm font-mono text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground group/code"
          >
            <p className="line-clamp-4 leading-relaxed">{prompt.content}</p>
            <div className="absolute inset-0 flex items-center justify-center bg-black/5 opacity-0 backdrop-blur-[1px] transition-all group-hover/code:opacity-100 rounded-md">
              <span className="flex items-center gap-2 rounded-full bg-background px-3 py-1 text-xs font-medium shadow-sm">
                <Copy className="h-3 w-3" /> Click to copy
              </span>
            </div>
          </div>
        </CardContent>

        {/* Footer */}
        <CardFooter className="p-3 pt-0 flex justify-between items-center opacity-80 group-hover:opacity-100 transition-opacity">
          <Button
            variant="ghost"
            size="sm"
            className="h-8 px-2 text-muted-foreground hover:text-amber-500 hover:bg-amber-500/10"
            onClick={() => favMutation.mutate({ data: { id: prompt.id, isFavorite: !prompt.isFavorite }})}
          >
            <Star className={cn("h-4 w-4 transition-all", prompt.isFavorite ? "fill-amber-500 text-amber-500 scale-110" : "")} />
          </Button>

          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
             <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setIsEditOpen(true)}>
                  <Pencil className="mr-2 h-4 w-4" /> Edit
                </DropdownMenuItem>
                
                {prompt.isPublic && (
                  <DropdownMenuItem asChild>
                     <Link to="/p/$id" params={{ id: prompt.id }} target="_blank">
                        <Share2 className="mr-2 h-4 w-4" /> Share Public Link
                     </Link>
                  </DropdownMenuItem>
                )}
                
                <DropdownMenuItem 
                  onClick={() => deleteMutation.mutate({ data: prompt.id })}
                  className="text-red-500 focus:text-red-500 focus:bg-red-500/10"
                >
                  <Trash2 className="mr-2 h-4 w-4" /> Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
             </DropdownMenu>
          </div>
        </CardFooter>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Edit Prompt</DialogTitle>
            <DialogDescription>
              Modify your prompt. Use AI to rewrite it for better results.
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-5 py-4">
            <div className="grid gap-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={editForm.title}
                onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
              />
            </div>
            
            <div className="grid gap-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="content">Prompt Content</Label>
                
                {/* --- AI IMPROVE BUTTON --- */}
                <Button 
                    variant="outline" 
                    size="sm" 
                    className="h-7 text-xs border-gray-200 bg-indigo-50 text-gray-600 hover:bg-indigo-100 hover:text-gray-800 dark:bg-indigo-950/30 dark:border-gray-800 dark:text-gray-300"
                    onClick={handleAiImprove}
                    disabled={improveMutation.status === 'pending' || !editForm.content}
                >
                    {improveMutation.status === 'pending' ? (
                        <Loader2 className="mr-1.5 h-3 w-3 animate-spin" />
                    ) : (
                        <Wand2 className="mr-1.5 h-3 w-3" />
                    )}
                    {improveMutation.status === 'pending' ? 'Optimizing...' : 'Improve with AI'}
                </Button>
              </div>
              
              <Textarea
                id="content"
                className="min-h-[200px] font-mono text-sm leading-relaxed"
                value={editForm.content}
                onChange={(e) => setEditForm({ ...editForm, content: e.target.value })}
                placeholder="Write your prompt here..."
              />
              <p className="text-[11px] text-muted-foreground text-right">
                {editForm.content.length} characters
              </p>
            </div>

            <div className="flex items-center justify-between rounded-lg border p-3 shadow-sm bg-muted/20">
              <div className="space-y-0.5">
                <Label className="text-sm">Public Visibility</Label>
                <div className="text-[12px] text-muted-foreground">
                  Allow others to view this prompt via link.
                </div>
              </div>
              <Switch
                checked={editForm.isPublic}
                onCheckedChange={(checked) => setEditForm({ ...editForm, isPublic: checked })}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsEditOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveEdit} disabled={updateMutation.status === 'pending'}>
              {updateMutation.status === 'pending' && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}