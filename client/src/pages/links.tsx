import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { type Link as LinkType, type InsertLink, insertLinkSchema } from "@shared/schema";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useAdmin } from "@/contexts/admin-context";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Plus, Link2, ExternalLink, Pencil, Trash2, Search, Github, Twitter, Linkedin, BookOpen, FileText } from "lucide-react";

const iconMap: Record<string, any> = { Github, Twitter, Linkedin, BookOpen, FileText, Link2 };

function LinkIcon({ name }: { name: string | null }) {
  const Icon = (name && iconMap[name]) ? iconMap[name] : Link2;
  return <Icon className="w-4 h-4" />;
}

const formSchema = insertLinkSchema;
type FormValues = z.infer<typeof formSchema>;

function LinkForm({ defaultValues, onSubmit, isPending }: { defaultValues?: Partial<FormValues>; onSubmit: (v: FormValues) => void; isPending: boolean }) {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { title: "", url: "", description: "", category: "General", icon: "", ...defaultValues },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField control={form.control} name="title" render={({ field }) => (
          <FormItem><FormLabel>Title</FormLabel><FormControl><Input placeholder="Link name" data-testid="input-link-title" {...field} /></FormControl><FormMessage /></FormItem>
        )} />
        <FormField control={form.control} name="url" render={({ field }) => (
          <FormItem><FormLabel>URL</FormLabel><FormControl><Input placeholder="https://" data-testid="input-link-url" {...field} /></FormControl><FormMessage /></FormItem>
        )} />
        <FormField control={form.control} name="description" render={({ field }) => (
          <FormItem><FormLabel>Description <span className="text-muted-foreground text-xs">(optional)</span></FormLabel><FormControl><Input placeholder="What's this link for?" data-testid="input-link-description" {...field} value={field.value ?? ""} /></FormControl><FormMessage /></FormItem>
        )} />
        <div className="grid grid-cols-2 gap-4">
          <FormField control={form.control} name="category" render={({ field }) => (
            <FormItem><FormLabel>Category</FormLabel><FormControl><Input placeholder="Social, Tools, etc." data-testid="input-link-category" {...field} /></FormControl><FormMessage /></FormItem>
          )} />
          <FormField control={form.control} name="icon" render={({ field }) => (
            <FormItem><FormLabel>Icon <span className="text-muted-foreground text-xs">(optional)</span></FormLabel><FormControl><Input placeholder="Github, Twitter..." data-testid="input-link-icon" {...field} value={field.value ?? ""} /></FormControl><FormMessage /></FormItem>
          )} />
        </div>
        <DialogFooter>
          <Button type="submit" disabled={isPending} data-testid="button-save-link">{isPending ? "Saving..." : "Save Link"}</Button>
        </DialogFooter>
      </form>
    </Form>
  );
}

function LinkCard({ link, onEdit, onDelete, isAdmin }: { link: LinkType; onEdit: () => void; onDelete: () => void; isAdmin: boolean }) {
  return (
    <div
      className="group rounded-xl hover-elevate p-4"
      style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}
      data-testid={`card-link-${link.id}`}
    >
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: "rgba(255,255,255,0.08)" }}>
          <LinkIcon name={link.icon} />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-foreground text-sm truncate mb-1">{link.title}</h3>
          {link.description && <p className="text-xs text-foreground/50 line-clamp-2 mb-2">{link.description}</p>}
          <a href={link.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs truncate" style={{ color: "hsl(192 100% 60%)" }} data-testid={`link-visit-${link.id}`}>
            <ExternalLink className="w-3 h-3 flex-shrink-0" />
            <span className="truncate">{link.url.replace(/^https?:\/\//, "")}</span>
          </a>
        </div>
      </div>
      {isAdmin && (
        <div className="flex items-center justify-end gap-1 mt-3 pt-2 border-t border-white/8">
          <Button variant="ghost" size="icon" onClick={onEdit} data-testid={`button-edit-link-${link.id}`}><Pencil className="w-3.5 h-3.5" /></Button>
          <Button variant="ghost" size="icon" onClick={onDelete} data-testid={`button-delete-link-${link.id}`}><Trash2 className="w-3.5 h-3.5 text-destructive" /></Button>
        </div>
      )}
    </div>
  );
}

export default function Links() {
  const { toast } = useToast();
  const { isAdmin } = useAdmin();
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("all");
  const [showDialog, setShowDialog] = useState(false);
  const [editing, setEditing] = useState<LinkType | null>(null);

  const { data: links, isLoading } = useQuery<LinkType[]>({ queryKey: ["/api/links"] });

  const createMutation = useMutation({
    mutationFn: (data: InsertLink) => apiRequest("POST", "/api/links", data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/links"] }); setShowDialog(false); toast({ title: "Link saved" }); },
    onError: () => toast({ title: "Failed to save", variant: "destructive" }),
  });
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<InsertLink> }) => apiRequest("PATCH", `/api/links/${id}`, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/links"] }); setEditing(null); toast({ title: "Link updated" }); },
    onError: () => toast({ title: "Failed to update", variant: "destructive" }),
  });
  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/links/${id}`),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/links"] }); toast({ title: "Link deleted" }); },
    onError: () => toast({ title: "Failed to delete", variant: "destructive" }),
  });

  function handleSubmit(values: FormValues) {
    if (editing) { updateMutation.mutate({ id: editing.id, data: values }); }
    else { createMutation.mutate(values); }
  }

  const categories = [...new Set((links ?? []).map(l => l.category))];

  const filtered = (links ?? []).filter(l => {
    const matchSearch = l.title.toLowerCase().includes(search.toLowerCase()) || (l.description ?? "").toLowerCase().includes(search.toLowerCase());
    const matchCat = filterCat === "all" || l.category === filterCat;
    return matchSearch && matchCat;
  });

  const grouped = categories.reduce<Record<string, LinkType[]>>((acc, cat) => {
    const items = filtered.filter(l => l.category === cat);
    if (items.length > 0) acc[cat] = items;
    return acc;
  }, {});

  return (
    <div className="min-h-screen pt-20 pb-16 px-6">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between gap-4 mb-8 pt-6">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Links</h1>
            <p className="text-muted-foreground text-sm mt-0.5">Your bookmarks, social profiles, and important URLs</p>
          </div>
          {isAdmin && (
            <Button onClick={() => { setEditing(null); setShowDialog(true); }} data-testid="button-add-link">
              <Plus className="w-4 h-4 mr-1.5" /> Add Link
            </Button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 mb-8">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <Input placeholder="Search links..." value={search} onChange={e => setSearch(e.target.value)} className="pl-8" data-testid="input-search-links" />
          </div>
          <div className="flex flex-wrap gap-1.5">
            <Button variant={filterCat === "all" ? "default" : "outline"} size="sm" onClick={() => setFilterCat("all")} data-testid="filter-links-all">All</Button>
            {categories.map(cat => (
              <Button key={cat} variant={filterCat === cat ? "default" : "outline"} size="sm" onClick={() => setFilterCat(cat)} data-testid={`filter-links-${cat.toLowerCase()}`}>{cat}</Button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Link2 className="w-10 h-10 text-muted-foreground mb-3" />
            <p className="font-medium text-foreground">No links found</p>
            <p className="text-sm text-muted-foreground mt-1">Add links to websites, profiles, and resources</p>
          </div>
        ) : filterCat !== "all" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map(link => <LinkCard key={link.id} link={link} isAdmin={isAdmin} onEdit={() => { setEditing(link); setShowDialog(true); }} onDelete={() => deleteMutation.mutate(link.id)} />)}
          </div>
        ) : (
          <div className="space-y-8">
            {Object.entries(grouped).map(([cat, items]) => (
              <div key={cat}>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xs px-2.5 py-1 rounded-full font-medium" style={{ background: "rgba(255,255,255,0.08)", color: "hsl(var(--foreground) / 0.8)" }}>{cat}</span>
                  <span className="text-xs text-muted-foreground">{items.length} link{items.length !== 1 ? "s" : ""}</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {items.map(link => <LinkCard key={link.id} link={link} isAdmin={isAdmin} onEdit={() => { setEditing(link); setShowDialog(true); }} onDelete={() => deleteMutation.mutate(link.id)} />)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Dialog open={showDialog} onOpenChange={(open) => { setShowDialog(open); if (!open) setEditing(null); }}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>{editing ? "Edit Link" : "Add Link"}</DialogTitle></DialogHeader>
          <LinkForm defaultValues={editing ?? undefined} onSubmit={handleSubmit} isPending={createMutation.isPending || updateMutation.isPending} />
        </DialogContent>
      </Dialog>
    </div>
  );
}
