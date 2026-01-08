import { createFileRoute } from '@tanstack/react-router';
import { createServerFn } from '@tanstack/react-start';
import { db } from 'db/drizzle';
import { prompts } from 'db/schema';
import { eq, and } from 'drizzle-orm';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Copy } from 'lucide-react';
import { toast } from 'sonner';

const getPublicPrompt = createServerFn()
  .inputValidator((id: string) => id)
  .handler(async ({ data: id }) => {
    const prompt = await db.query.prompts.findFirst({
      where: and(eq(prompts.id, id), eq(prompts.isPublic, true)),
      with: {
        author: true 
      }
    });
    
    if (!prompt) {
      throw new Error("Prompt Not Found");
    }
    return prompt;
  });

export const Route = createFileRoute('/p/$id')({
  loader: async ({ params }) => await getPublicPrompt({ data: params.id }),
  component: PublicPrompt,
  errorComponent: () => <div className="p-10 text-center">Prompt not found or is private.</div>
});

function PublicPrompt() {
  const prompt = Route.useLoaderData();

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 md:p-8">
      <div className="max-w-3xl w-full space-y-8">
        {/* Header */}
        <div className="space-y-4">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="text-primary border-primary">Public Template</Badge>
              <span className="text-sm text-muted-foreground">by {prompt.author.name}</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-foreground">
              {prompt.title}
            </h1>
          </div>
          
          <div className="flex gap-2">
            {prompt.tags?.map(tag => (
              <Badge key={tag} variant="secondary" className="px-3 py-1">{tag}</Badge>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="relative group rounded-xl border bg-card text-card-foreground shadow-sm overflow-hidden">
          <div className="absolute top-4 right-4 z-10">
            <Button 
              size="sm" 
              variant="secondary"
              onClick={() => {
                navigator.clipboard.writeText(prompt.content);
                toast.success("Copied to clipboard");
              }}
            >
              <Copy className="mr-2 h-4 w-4" /> Copy Prompt
            </Button>
          </div>
          <div className="p-6 md:p-10 font-mono text-sm md:text-base leading-relaxed whitespace-pre-wrap bg-muted/30">
            {prompt.content}
          </div>
        </div>

        <div className="text-center pt-8 border-t">
          <p className="text-muted-foreground text-sm">
            Built with <strong>PromptVault</strong>
          </p>
        </div>
      </div>
    </div>
  );
}