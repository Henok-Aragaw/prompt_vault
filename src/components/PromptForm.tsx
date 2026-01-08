import { useState } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { createPrompt, improvePromptDraft } from "@/server/functions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Sparkles, Loader2 } from "lucide-react"
import { toast } from "sonner"

interface PromptFormProps {
  onSuccess: () => void
}

export function PromptForm({ onSuccess }: PromptFormProps) {
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [isPublic, setIsPublic] = useState(false)

  const queryClient = useQueryClient()

  const createMutation = useMutation({
    mutationFn: createPrompt,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["prompts"] })
      toast.success("Prompt saved!")
      onSuccess()
    },
    onError: () => toast.error("Failed to save prompt"),
  })

  const improveMutation = useMutation({
    mutationFn: improvePromptDraft,
    onSuccess: (improved) => {
      setContent(improved)
      toast.success("AI refined your prompt!")
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    createMutation.mutate({
      data: {
        title,
        content,
        isPublic,
      },
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 pt-4">
      <div className="space-y-2">
        <Label>Title</Label>
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., SEO Blog Generator"
          required
        />
      </div>

      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <Label>Prompt</Label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              improveMutation.mutate({
                data: content,
              })
            }
            disabled={!content || improveMutation.isPending}
            className="text-xs h-7"
          >
            {improveMutation.isPending ? (
              <Loader2 className="mr-2 h-3 w-3 animate-spin" />
            ) : (
              <Sparkles className="mr-2 h-3 w-3 text-gray-900" />
            )}
            Improve with AI
          </Button>
        </div>

        <Textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="h-40 font-mono text-sm"
          placeholder="Act as a senior engineer..."
          required
        />
      </div>

      <div className="flex items-center space-x-2">
        <Switch
          id="public"
          checked={isPublic}
          onCheckedChange={setIsPublic}
        />
        <Label htmlFor="public">Make Public</Label>
      </div>

      <Button
        type="submit"
        className="w-full"
        disabled={createMutation.isPending}
      >
        {createMutation.isPending && (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        )}
        Save to Vault
      </Button>
    </form>
  )
}
