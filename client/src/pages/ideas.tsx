import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { type Idea, type InsertIdea, insertIdeaSchema } from "@shared/schema";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useAdmin } from "@/contexts/admin-context";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Plus, Lightbulb, Pencil, Trash2, Search } from "lucide-react";

const statusConfig: Record<string, { label: string; color: string }> = {
  raw: { label: "Raw", color: "bg-slate-800 text-slate-400" },
  exploring: { label: "Exploring", color: "bg-blue-900/40 text-blue-400" },
  prototyping: { label: "Prototyping", color: "bg-orange-900/40 text-orange-400" },
  shelved: { label: "Shelved", color: "bg-gray-800 text-gray-500" },
};

const formSchema = insertIdeaSchema.extend({ tagsRaw: z.string().optional() });
type FormValues = z.infer<typeof formSchema>;

function IdeaForm({ defaultValues, onSubmit, isPending }: { defaultValues?: Partial<FormValues>; onSubmit: (v: FormValues) => void; isPending: boolean }) {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { title: "", description: "", category: "General", status: "raw", tags: [], tagsRaw: "", ...defaultValues },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField control={form.control} name="title" render={({ field }) => (
          <FormItem><FormLabel>Title</FormLabel><FormControl><Input placeholder="Idea name" data-testid="input-idea-title" {...field} /></FormControl><FormMessage /></FormItem>
        )} />
        <FormField control={form.control} name="description" render={({ field }) => (
          <FormItem><FormLabel>Description</FormLabel><FormControl><Textarea placeholder="Describe the idea, the problem it solves..." rows={4} data-testid="input-idea-description" {...field} /></FormControl><FormMessage /></FormItem>
        )} />
        <div className="grid grid-cols-2 gap-4">
          <FormField control={form.control} name="category" render={({ field }) => (
            <FormItem><FormLabel>Category</FormLabel><FormControl><Input placeholder="e.g. AI, Community" data-testid="input-idea-category" {...field} /></FormControl><FormMessage /></FormItem>
          )} />
          <FormField control={form.control} name="status" render={({ field }) => (
            <FormItem>
              <FormLabel>Status</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl><SelectTrigger data-testid="select-idea-status"><SelectValue /></SelectTrigger></FormControl>
                <SelectContent>
                  <SelectItem value="raw">Raw</SelectItem>
                  <SelectItem value="exploring">Exploring</SelectItem>
                  <SelectItem value="prototyping">Prototyping</SelectItem>
                  <SelectItem value="shelved">Shelved</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )} />
        </div>
        <FormField control={form.control} name="tagsRaw" render={({ field }) => (
          <FormItem><FormLabel>Tags <span className="text-muted-foreground text-xs">(comma separated)</span></FormLabel><FormControl><Input placeholder="AI, Mobile, B2C" data-testid="input-idea-tags" {...field} /></FormControl><FormMessage /></FormItem>
        )} />
        <DialogFooter>
          <Button type="submit" disabled={isPending} data-testid="button-save-idea">{isPending ? "Saving..." : "Save Idea"}</Button>
        </DialogFooter>
      </form>
    </Form>
  );
}

function IdeaCard({ idea, onEdit, onDelete, isAdmin }: { idea: Idea; onEdit: () => void; onDelete: () => void; isAdmin: boolean }) {
  const config = statusConfig[idea.status] ?? statusConfig.raw;
  return (
    <div
      className="group rounded-xl hover-elevate p-5"
      style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}
      data-testid={`card-idea-${idea.id}`}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <h3 className="font-semibold text-foreground text-sm leading-snug flex-1">{idea.title}</h3>
        <span className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${config.color}`}>{config.label}</span>
      </div>
      <Badge variant="outline" className="mb-3 text-xs">{idea.category}</Badge>
      <p className="text-sm text-foreground/60 line-clamp-3 mb-4">{idea.description}</p>
      <div className="flex items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {idea.tags.slice(0, 3).map(tag => (
            <span key={tag} className="text-xs px-2 py-0.5 rounded-full" style={{ background: "rgba(255,255,255,0.07)", color: "hsl(var(--foreground) / 0.8)" }}>
              {tag}
            </span>
          ))}
        </div>
        {isAdmin && (
          <div className="flex gap-1">
            <Button variant="ghost" size="icon" onClick={onEdit} data-testid={`button-edit-idea-${idea.id}`}><Pencil className="w-3.5 h-3.5" /></Button>
            <Button variant="ghost" size="icon" onClick={onDelete} data-testid={`button-delete-idea-${idea.id}`}><Trash2 className="w-3.5 h-3.5 text-destructive" /></Button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Ideas() {
  const { toast } = useToast();
  const { isAdmin } = useAdmin();
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [showDialog, setShowDialog] = useState(false);
  const [editing, setEditing] = useState<Idea | null>(null);

  const { data: ideas, isLoading } = useQuery<Idea[]>({ queryKey: ["/api/ideas"] });

  const createMutation = useMutation({
    mutationFn: (data: InsertIdea) => apiRequest("POST", "/api/ideas", data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/ideas"] }); setShowDialog(false); toast({ title: "Idea saved" }); },
    onError: () => toast({ title: "Failed to save", variant: "destructive" }),
  });
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<InsertIdea> }) => apiRequest("PATCH", `/api/ideas/${id}`, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/ideas"] }); setEditing(null); toast({ title: "Idea updated" }); },
    onError: () => toast({ title: "Failed to update", variant: "destructive" }),
  });
  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/ideas/${id}`),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/ideas"] }); toast({ title: "Idea deleted" }); },
    onError: () => toast({ title: "Failed to delete", variant: "destructive" }),
  });

  function handleSubmit(values: FormValues) {
    const tags = (values.tagsRaw ?? "").split(",").map(t => t.trim()).filter(Boolean);
    const payload: InsertIdea = { title: values.title, description: values.description, category: values.category, status: values.status, tags };
    if (editing) { updateMutation.mutate({ id: editing.id, data: payload }); }
    else { createMutation.mutate(payload); }
  }

  const filtered = (ideas ?? []).filter(i => {
    const matchSearch = i.title.toLowerCase().includes(search.toLowerCase()) || i.description.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "all" || i.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const grouped = Object.entries(statusConfig).reduce<Record<string, Idea[]>>((acc, [key]) => {
    acc[key] = filtered.filter(i => i.status === key);
    return acc;
  }, {});

  return (
    <div className="min-h-screen pt-20 pb-16 px-6">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between gap-4 mb-8 pt-6">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Ideas</h1>
            <p className="text-muted-foreground text-sm mt-0.5">Capture, track, and develop your best ideas</p>
          </div>
          {isAdmin && (
            <Button onClick={() => { setEditing(null); setShowDialog(true); }} data-testid="button-add-idea">
              <Plus className="w-4 h-4 mr-1.5" /> Add Idea
            </Button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 mb-8">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <Input placeholder="Search ideas..." value={search} onChange={e => setSearch(e.target.value)} className="pl-8" data-testid="input-search-ideas" />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {["all", ...Object.keys(statusConfig)].map(s => (
              <Button key={s} variant={filterStatus === s ? "default" : "outline"} size="sm" onClick={() => setFilterStatus(s)} data-testid={`filter-idea-${s}`}>
                {s === "all" ? "All" : statusConfig[s]?.label ?? s}
              </Button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)}</div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Lightbulb className="w-10 h-10 text-muted-foreground mb-3" />
            <p className="font-medium text-foreground">No ideas found</p>
            <p className="text-sm text-muted-foreground mt-1">Add your first idea or adjust your search</p>
          </div>
        ) : filterStatus === "all" ? (
          <div className="space-y-8">
            {Object.entries(statusConfig).map(([status, config]) => {
              const items = grouped[status];
              if (!items || items.length === 0) return null;
              return (
                <div key={status}>
                  <div className="flex items-center gap-2 mb-3">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${config.color}`}>{config.label}</span>
                    <span className="text-xs text-muted-foreground">{items.length} {items.length === 1 ? "idea" : "ideas"}</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {items.map(idea => (
                      <IdeaCard key={idea.id} idea={idea} isAdmin={isAdmin} onEdit={() => { setEditing(idea); setShowDialog(true); }} onDelete={() => deleteMutation.mutate(idea.id)} />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map(idea => (
              <IdeaCard key={idea.id} idea={idea} isAdmin={isAdmin} onEdit={() => { setEditing(idea); setShowDialog(true); }} onDelete={() => deleteMutation.mutate(idea.id)} />
            ))}
          </div>
        )}
      </div>

      <Dialog open={showDialog} onOpenChange={(open) => { setShowDialog(open); if (!open) setEditing(null); }}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>{editing ? "Edit Idea" : "Capture an Idea"}</DialogTitle></DialogHeader>
          <IdeaForm
            defaultValues={editing ? { ...editing, tagsRaw: editing.tags.join(", ") } : undefined}
            onSubmit={handleSubmit}
            isPending={createMutation.isPending || updateMutation.isPending}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
