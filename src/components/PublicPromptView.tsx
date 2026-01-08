import { Prompt } from "db/schema"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Copy, Sparkles, Check } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { Link } from "@tanstack/react-router"

export function PublicPromptView({ prompt }: { prompt: Prompt }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText(prompt.content)
    setCopied(true)
    toast.success("Copied to clipboard")
    setTimeout(() => setCopied(false), 2000)
  }

  // Reuse your score logic
  const score = prompt.aiScore ?? 0
  const scoreColor = score >= 8 ? "text-emerald-500 bg-emerald-500/10 border-emerald-500/20" 
    : score >= 5 ? "text-amber-500 bg-amber-500/10 border-amber-500/20" 
    : "text-red-500 bg-red-500/10 border-red-500/20"

  return (
    <Card className="shadow-lg border-muted">
      <CardHeader className="p-6 pb-4 space-y-4">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold text-foreground">{prompt.title}</h1>
            <div className="flex gap-2 mt-2">
              {prompt.tags?.map((tag) => (
                <Badge key={tag} variant="secondary">
                  {tag}
                </Badge>
              ))}
            </div>
          </div>
          
          <div className={cn("flex items-center gap-1.5 text-sm font-medium px-3 py-1 rounded-full border", scoreColor)}>
            <Sparkles className="w-4 h-4" />
            <span>AI Score: {score}/10</span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-6 pt-2">
        <div className="relative group">
          <pre className="whitespace-pre-wrap font-sans text-base leading-relaxed bg-muted/50 p-6 rounded-lg border border-muted-foreground/10 text-foreground/90">
            {prompt.content}
          </pre>
          
          <div className="absolute top-3 right-3">
             <Button 
                size="sm" 
                variant={copied ? "default" : "secondary"}
                onClick={handleCopy}
                className="transition-all"
             >
                {copied ? <Check className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
                {copied ? "Copied" : "Copy Prompt"}
             </Button>
          </div>
        </div>

        <div className="mt-6 pt-6 border-t text-center text-sm text-muted-foreground">
           Shared via <span className="font-semibold text-foreground">PromptApp</span>. 
           <Link to="/" className="underline ml-1 hover:text-primary">
             Start analyzing your own prompts for free.
           </Link>
        </div>
      </CardContent>
    </Card>
  )
}