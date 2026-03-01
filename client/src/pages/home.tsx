import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { type Project, type Idea, type Link as LinkType } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowRight, FolderKanban, Lightbulb, Link2, Star, TrendingUp, Zap } from "lucide-react";

const statusColors: Record<string, string> = {
  active: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400",
  "in-progress": "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400",
  idea: "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-400",
  paused: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
  raw: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400",
  exploring: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400",
  prototyping: "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-400",
};

function StatCard({ icon: Icon, label, value, href, color }: { icon: any; label: string; value: number; href: string; color: string }) {
  return (
    <Link href={href}>
      <div className="group cursor-pointer rounded-md border border-border bg-card p-5 hover-elevate transition-all">
        <div className="flex items-center justify-between mb-3">
          <div className={`w-9 h-9 rounded-md flex items-center justify-center ${color}`}>
            <Icon className="w-4 h-4" />
          </div>
          <ArrowRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
        <div className="text-2xl font-bold text-foreground">{value}</div>
        <div className="text-sm text-muted-foreground mt-0.5">{label}</div>
      </div>
    </Link>
  );
}

function ProjectCardSmall({ project }: { project: Project }) {
  return (
    <div className="flex items-start gap-3 py-3 border-b border-border last:border-0" data-testid={`project-item-${project.id}`}>
      <div className="w-8 h-8 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
        <FolderKanban className="w-3.5 h-3.5 text-primary" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm font-medium text-foreground truncate">{project.title}</span>
          {project.featured && <Star className="w-3 h-3 text-amber-500 flex-shrink-0" />}
        </div>
        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{project.description}</p>
      </div>
      <span className={`text-xs px-2 py-0.5 rounded-md font-medium flex-shrink-0 ${statusColors[project.status] ?? statusColors.idea}`}>
        {project.status}
      </span>
    </div>
  );
}

function IdeaCardSmall({ idea }: { idea: Idea }) {
  return (
    <div className="flex items-start gap-3 py-3 border-b border-border last:border-0" data-testid={`idea-item-${idea.id}`}>
      <div className="w-8 h-8 rounded-md bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center flex-shrink-0 mt-0.5">
        <Lightbulb className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
      </div>
      <div className="flex-1 min-w-0">
        <span className="text-sm font-medium text-foreground line-clamp-1">{idea.title}</span>
        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{idea.description}</p>
      </div>
      <span className={`text-xs px-2 py-0.5 rounded-md font-medium flex-shrink-0 ${statusColors[idea.status] ?? statusColors.raw}`}>
        {idea.status}
      </span>
    </div>
  );
}

export default function Home() {
  const { data: projects, isLoading: loadingProjects } = useQuery<Project[]>({ queryKey: ["/api/projects"] });
  const { data: ideas, isLoading: loadingIdeas } = useQuery<Idea[]>({ queryKey: ["/api/ideas"] });
  const { data: links, isLoading: loadingLinks } = useQuery<LinkType[]>({ queryKey: ["/api/links"] });

  const featuredProjects = projects?.filter(p => p.featured) ?? [];
  const activeProjects = projects?.filter(p => p.status === "active").length ?? 0;
  const recentProjects = projects?.slice(0, 4) ?? [];
  const recentIdeas = ideas?.slice(0, 3) ?? [];

  return (
    <div className="h-full overflow-y-auto">
      <div className="max-w-5xl mx-auto px-6 py-8">
        {/* Hero */}
        <div className="mb-10">
          <div className="flex items-center gap-2 mb-3">
            <Zap className="w-4 h-4 text-primary" />
            <span className="text-xs font-medium text-primary uppercase tracking-wider">Personal Hub</span>
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="text-hero-title">Welcome back</h1>
          <p className="text-muted-foreground max-w-xl" data-testid="text-hero-subtitle">
            Your central place for everything you're building — projects, ideas, and external links all in one view.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-10">
          {loadingProjects ? (
            Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-md" />)
          ) : (
            <>
              <StatCard icon={FolderKanban} label="Total Projects" value={projects?.length ?? 0} href="/projects" color="bg-primary/10 text-primary" />
              <StatCard icon={Lightbulb} label="Ideas Captured" value={ideas?.length ?? 0} href="/ideas" color="bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400" />
              <StatCard icon={Link2} label="Saved Links" value={links?.length ?? 0} href="/links" color="bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400" />
            </>
          )}
        </div>

        {/* Featured Projects */}
        {featuredProjects.length > 0 && (
          <div className="mb-10">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-4 h-4 text-primary" />
              <h2 className="text-base font-semibold text-foreground">Featured Projects</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {featuredProjects.map(project => (
                <div key={project.id} className="rounded-md border border-border bg-card p-5 hover-elevate" data-testid={`featured-project-${project.id}`}>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-2">
                      <Star className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
                      <span className="text-sm font-semibold text-foreground">{project.title}</span>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-md font-medium flex-shrink-0 ${statusColors[project.status] ?? statusColors.active}`}>
                      {project.status}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{project.description}</p>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      {project.tags.slice(0, 3).map(tag => (
                        <Badge key={tag} variant="secondary" className="text-xs">{tag}</Badge>
                      ))}
                    </div>
                    {project.url && (
                      <a href={project.url} target="_blank" rel="noopener noreferrer">
                        <Button variant="outline" size="sm" data-testid={`button-visit-${project.id}`}>Visit</Button>
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent + Ideas grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Recent Projects */}
          <Card className="border-card-border">
            <CardHeader className="flex flex-row items-center justify-between gap-1 pb-3">
              <CardTitle className="text-sm font-semibold">Recent Projects</CardTitle>
              <Link href="/projects">
                <Button variant="ghost" size="sm" className="text-xs text-muted-foreground" data-testid="link-all-projects">
                  View all <ArrowRight className="w-3 h-3 ml-1" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="pt-0">
              {loadingProjects ? (
                Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-12 mb-2 rounded-md" />)
              ) : recentProjects.length === 0 ? (
                <div className="text-center py-6 text-muted-foreground text-sm">No projects yet</div>
              ) : (
                recentProjects.map(p => <ProjectCardSmall key={p.id} project={p} />)
              )}
            </CardContent>
          </Card>

          {/* Recent Ideas */}
          <Card className="border-card-border">
            <CardHeader className="flex flex-row items-center justify-between gap-1 pb-3">
              <CardTitle className="text-sm font-semibold">Latest Ideas</CardTitle>
              <Link href="/ideas">
                <Button variant="ghost" size="sm" className="text-xs text-muted-foreground" data-testid="link-all-ideas">
                  View all <ArrowRight className="w-3 h-3 ml-1" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="pt-0">
              {loadingIdeas ? (
                Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-12 mb-2 rounded-md" />)
              ) : recentIdeas.length === 0 ? (
                <div className="text-center py-6 text-muted-foreground text-sm">No ideas yet</div>
              ) : (
                recentIdeas.map(i => <IdeaCardSmall key={i.id} idea={i} />)
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
