import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { type Project, type InsertProject, insertProjectSchema } from "@shared/schema";
import { queryClient, apiRequest } from "@/lib/queryClient";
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
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Plus, ExternalLink, Star, Pencil, Trash2, FolderKanban, Search } from "lucide-react";

const statusColors: Record<string, string> = {
  active: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400",
  "in-progress": "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400",
  paused: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
  idea: "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-400",
};

const formSchema = insertProjectSchema.extend({
  tagsRaw: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

function ProjectForm({
  defaultValues,
  onSubmit,
  isPending,
}: {
  defaultValues?: Partial<FormValues>;
  onSubmit: (values: FormValues) => void;
  isPending: boolean;
}) {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      url: "",
      imageUrl: "",
      category: "General",
      status: "active",
      featured: false,
      tags: [],
      tagsRaw: "",
      ...defaultValues,
    },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField control={form.control} name="title" render={({ field }) => (
          <FormItem>
            <FormLabel>Title</FormLabel>
            <FormControl><Input placeholder="Project name" data-testid="input-project-title" {...field} /></FormControl>
            <FormMessage />
          </FormItem>
        )} />

        <FormField control={form.control} name="description" render={({ field }) => (
          <FormItem>
            <FormLabel>Description</FormLabel>
            <FormControl><Textarea placeholder="What is this project about?" rows={3} data-testid="input-project-description" {...field} /></FormControl>
            <FormMessage />
          </FormItem>
        )} />

        <div className="grid grid-cols-2 gap-4">
          <FormField control={form.control} name="url" render={({ field }) => (
            <FormItem>
              <FormLabel>URL <span className="text-muted-foreground text-xs">(optional)</span></FormLabel>
              <FormControl><Input placeholder="https://" data-testid="input-project-url" {...field} value={field.value ?? ""} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="category" render={({ field }) => (
            <FormItem>
              <FormLabel>Category</FormLabel>
              <FormControl><Input placeholder="e.g. SaaS, Tools" data-testid="input-project-category" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <FormField control={form.control} name="status" render={({ field }) => (
            <FormItem>
              <FormLabel>Status</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger data-testid="select-project-status">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="in-progress">In Progress</SelectItem>
                  <SelectItem value="paused">Paused</SelectItem>
                  <SelectItem value="idea">Idea</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="tagsRaw" render={({ field }) => (
            <FormItem>
              <FormLabel>Tags <span className="text-muted-foreground text-xs">(comma separated)</span></FormLabel>
              <FormControl><Input placeholder="React, SaaS, AI" data-testid="input-project-tags" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
        </div>

        <FormField control={form.control} name="featured" render={({ field }) => (
          <FormItem className="flex flex-row items-center justify-between rounded-md border border-border p-3">
            <div>
              <FormLabel className="text-sm font-medium">Featured</FormLabel>
              <p className="text-xs text-muted-foreground">Show this project prominently on your overview</p>
            </div>
            <FormControl>
              <Switch checked={field.value ?? false} onCheckedChange={field.onChange} data-testid="switch-project-featured" />
            </FormControl>
          </FormItem>
        )} />

        <DialogFooter>
          <Button type="submit" disabled={isPending} data-testid="button-save-project">
            {isPending ? "Saving..." : "Save Project"}
          </Button>
        </DialogFooter>
      </form>
    </Form>
  );
}

export default function Projects() {
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [showDialog, setShowDialog] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);

  const { data: projects, isLoading } = useQuery<Project[]>({ queryKey: ["/api/projects"] });

  const createMutation = useMutation({
    mutationFn: (data: InsertProject) => apiRequest("POST", "/api/projects", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      setShowDialog(false);
      toast({ title: "Project added" });
    },
    onError: () => toast({ title: "Failed to save", variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<InsertProject> }) =>
      apiRequest("PATCH", `/api/projects/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      setEditing(null);
      toast({ title: "Project updated" });
    },
    onError: () => toast({ title: "Failed to update", variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/projects/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      toast({ title: "Project deleted" });
    },
    onError: () => toast({ title: "Failed to delete", variant: "destructive" }),
  });

  function handleSubmit(values: FormValues) {
    const tags = (values.tagsRaw ?? "").split(",").map(t => t.trim()).filter(Boolean);
    const payload: InsertProject = {
      title: values.title,
      description: values.description,
      url: values.url || null,
      imageUrl: null,
      category: values.category,
      status: values.status,
      tags,
      featured: values.featured ?? false,
    };
    if (editing) {
      updateMutation.mutate({ id: editing.id, data: payload });
    } else {
      createMutation.mutate(payload);
    }
  }

  const filtered = (projects ?? []).filter(p => {
    const matchSearch =
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "all" || p.status === filterStatus;
    return matchSearch && matchStatus;
  });

  return (
    <div className="h-full overflow-y-auto">
      <div className="max-w-5xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Projects</h1>
            <p className="text-muted-foreground text-sm mt-0.5">Everything you're building, shipped, or planning</p>
          </div>
          <Button onClick={() => { setEditing(null); setShowDialog(true); }} data-testid="button-add-project">
            <Plus className="w-4 h-4 mr-1.5" /> Add Project
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-3 mb-6">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <Input
              placeholder="Search projects..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-8"
              data-testid="input-search-projects"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {["all", "active", "in-progress", "paused", "idea"].map(s => (
              <Button
                key={s}
                variant={filterStatus === s ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterStatus(s)}
                data-testid={`filter-status-${s}`}
              >
                {s === "all" ? "All" : s.charAt(0).toUpperCase() + s.slice(1)}
              </Button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-48 rounded-md" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <FolderKanban className="w-10 h-10 text-muted-foreground mb-3" />
            <p className="font-medium text-foreground">No projects found</p>
            <p className="text-sm text-muted-foreground mt-1">Try adjusting your search or add a new project</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map(project => (
              <div key={project.id} className="group relative rounded-md border border-border bg-card hover-elevate" data-testid={`card-project-${project.id}`}>
                <div className="p-5">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      {project.featured && <Star className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />}
                      <h3 className="font-semibold text-foreground text-sm truncate">{project.title}</h3>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-md font-medium flex-shrink-0 ${statusColors[project.status] ?? "bg-muted text-muted-foreground"}`}>
                      {project.status}
                    </span>
                  </div>
                  <Badge variant="outline" className="mb-3 text-xs">{project.category}</Badge>
                  <p className="text-sm text-muted-foreground line-clamp-3 mb-4">{project.description}</p>
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {project.tags.slice(0, 4).map(tag => (
                      <Badge key={tag} variant="secondary" className="text-xs">{tag}</Badge>
                    ))}
                  </div>
                  <div className="flex items-center gap-2 justify-end">
                    {project.url && (
                      <a href={project.url} target="_blank" rel="noopener noreferrer">
                        <Button variant="outline" size="sm" data-testid={`button-visit-${project.id}`}>
                          <ExternalLink className="w-3.5 h-3.5 mr-1" /> Visit
                        </Button>
                      </a>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => { setEditing(project); setShowDialog(true); }}
                      data-testid={`button-edit-project-${project.id}`}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => deleteMutation.mutate(project.id)}
                      data-testid={`button-delete-project-${project.id}`}
                    >
                      <Trash2 className="w-3.5 h-3.5 text-destructive" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Dialog open={showDialog} onOpenChange={(open) => { setShowDialog(open); if (!open) setEditing(null); }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Project" : "Add Project"}</DialogTitle>
          </DialogHeader>
          <ProjectForm
            defaultValues={editing ? { ...editing, tagsRaw: editing.tags.join(", ") } : undefined}
            onSubmit={handleSubmit}
            isPending={createMutation.isPending || updateMutation.isPending}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
