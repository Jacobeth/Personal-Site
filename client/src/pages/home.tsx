import { useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { type Project, type Idea, type Link as LinkType } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, ChevronDown, ExternalLink, FolderKanban, Lightbulb, Link2, Star } from "lucide-react";

const companies = [
  {
    id: "rbs",
    name: "Royal Bank of Scotland",
    shortName: "RBS",
    role: "Data Analyst",
    description: "Analyzed complex financial datasets and produced actionable reporting insights for internal stakeholders across the organization.",
    logoStyle: "font-bold text-xl tracking-wide text-foreground/90",
  },
  {
    id: "goldpoint",
    name: "GOLDPoint Systems",
    shortName: "GOLDPoint",
    role: "Loan Origination Specialist",
    description: "Managed software and website-enhancing projects for high-profile clients. Triaged communication between clients and development teams to ensure seamless delivery.",
    logoStyle: "font-bold text-xl tracking-wide text-yellow-400",
    logoImage: "/images/goldpoint-logo.png",
    logoBlend: "screen" as const,
    logoSize: "h-24",
  },
  {
    id: "fintilect",
    name: "Fintilect",
    shortName: "Fintilect",
    role: "Implementation Project Manager",
    description: "Led cross-functional teams to implement new features for clients. Built iOS apps for credit unions via Xcode, deployed code to remote servers, and scoped new web and mobile projects.",
    logoStyle: "font-bold text-2xl tracking-wide text-foreground/90",
    logoFirstLetterColor: "#b0160e",
  },
  {
    id: "uprightly",
    name: "Uprightly Spine Care Centers",
    shortName: "Uprightly",
    role: "Manufacturing Manager",
    description: "Facilitated product assembly and drove design iteration — manufacturing parts for testing, R&D, and production with a focus on precision and efficiency.",
    logoStyle: "font-bold text-xl tracking-wide text-emerald-400",
  },
  {
    id: "fivestar",
    name: "Five Star Line Striping",
    shortName: "Five Star",
    role: "Owner / Operator",
    description: "Founded and operated a professional parking lot line striping business, managing all aspects from client acquisition and equipment operation to quality control and project delivery.",
    logoStyle: "font-bold text-xl tracking-wide text-yellow-400",
    logoImage: "/images/fivestar-logo.png",
    logoBlend: "screen" as const,
    logoSize: "h-20",
  },
];

function ExperienceItem({ company }: { company: typeof companies[0] }) {
  return (
    <div className="experience-item relative flex flex-col items-center flex-shrink-0 px-10 group cursor-default hover:z-50" data-testid={`experience-${company.id}`}>
      <div className="experience-tooltip absolute top-full mt-4 w-72" style={{ zIndex: 9999 }}>
        <div
          className="absolute left-1/2 -translate-x-1/2 bottom-full w-0 h-0"
          style={{
            borderLeft: "6px solid transparent",
            borderRight: "6px solid transparent",
            borderBottom: "6px solid rgb(60, 90, 140)",
          }}
        />
        <div
          className="rounded-xl p-4 text-left"
          style={{
            background: "rgb(22, 48, 95)",
            border: "1px solid rgb(60, 90, 140)",
            boxShadow: "0 8px 32px rgb(0,0,0)",
          }}
        >
          <p className="text-xs font-semibold text-primary uppercase tracking-wider mb-1">{company.role}</p>
          <p className="text-sm text-foreground/80 leading-relaxed">{company.description}</p>
        </div>
      </div>

      <div className="flex flex-col items-center gap-2 py-3 px-4 rounded-xl transition-colors duration-200 group-hover:bg-white/5">
        <div className="h-24 flex items-center justify-center">
          {company.logoImage ? (
            <img
              src={company.logoImage}
              alt={company.name}
              className={`${company.logoSize ?? "h-10"} object-contain opacity-70 group-hover:opacity-100 transition-opacity duration-200`}
              style={company.logoBlend
                ? { mixBlendMode: company.logoBlend }
                : { filter: "invert(1) brightness(2)" }
              }
            />
          ) : company.logoFirstLetterColor ? (
            <span className={`${company.logoStyle} opacity-70 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap`}>
              <span style={{ color: company.logoFirstLetterColor }}>{company.shortName[0]}</span>
              {company.shortName.slice(1)}
            </span>
          ) : (
            <span className={`${company.logoStyle} opacity-70 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap`}>
              {company.shortName}
            </span>
          )}
        </div>
        <span className="text-xs text-muted-foreground">{company.role}</span>
      </div>
    </div>
  );
}

export default function Home() {
  const experienceRef = useRef<HTMLDivElement>(null);
  const { data: projects } = useQuery<Project[]>({ queryKey: ["/api/projects"] });
  const { data: ideas } = useQuery<Idea[]>({ queryKey: ["/api/ideas"] });
  const { data: links } = useQuery<LinkType[]>({ queryKey: ["/api/links"] });

  const featuredProjects = (projects ?? []).filter(p => p.featured);

  function scrollToExperience() {
    experienceRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <div className="min-h-screen bg-background" style={{ background: "radial-gradient(ellipse at 60% 20%, hsl(215 60% 12%) 0%, hsl(215 50% 7%) 60%)" }}>

      {/* Hero Section */}
      <section className="min-h-screen flex flex-col justify-center pt-20 pb-0">
        <div className="max-w-6xl mx-auto px-8 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">

            {/* Left — Text */}
            <div className="flex flex-col gap-6">
              <div>
                <h1 className="text-5xl lg:text-6xl font-light text-foreground leading-tight" data-testid="text-hero-name">
                  Jacob{" "}
                  <span className="font-bold">Hyrum Nelson</span>
                </h1>
                <p className="text-xl lg:text-2xl mt-3 font-medium" style={{ color: "hsl(192 100% 60%)" }} data-testid="text-hero-title">
                  Builder and Chief Innovator
                </p>
              </div>

              <p className="text-foreground/70 text-lg leading-relaxed max-w-lg" data-testid="text-hero-bio">
                I build clarity where others feel chaos. Blending strategy, creativity, and hands-on execution,
                I turn ideas into systems that work and teams that thrive. When something matters, I don't just
                talk about it — I design it, refine it, and deliver it with integrity.
              </p>

              <div className="flex flex-wrap gap-4 mt-2">
                <button
                  onClick={scrollToExperience}
                  className="px-6 py-2.5 rounded-full text-sm font-medium border transition-all duration-200 cursor-pointer"
                  style={{
                    borderColor: "rgba(255,255,255,0.25)",
                    color: "hsl(var(--foreground))",
                    background: "rgba(255,255,255,0.05)",
                  }}
                  data-testid="button-see-accomplishments"
                  onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.10)"; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.05)"; }}
                >
                  See My Accomplishments
                </button>

                <Link href="/projects">
                  <button
                    className="px-6 py-2.5 rounded-full text-sm font-medium transition-all duration-200 cursor-pointer"
                    style={{
                      background: "hsl(192 100% 55%)",
                      color: "hsl(215 50% 7%)",
                    }}
                    data-testid="button-see-projects"
                    onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.opacity = "0.85"; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.opacity = "1"; }}
                  >
                    See My Projects
                  </button>
                </Link>
              </div>

              {/* Quick stats */}
              <div className="flex flex-wrap gap-6 mt-4 pt-6 border-t border-white/8">
                <div className="text-center" data-testid="stat-projects">
                  <div className="text-2xl font-bold text-foreground">{projects?.length ?? "—"}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">Projects</div>
                </div>
                <div className="text-center" data-testid="stat-ideas">
                  <div className="text-2xl font-bold text-foreground">{ideas?.length ?? "—"}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">Ideas</div>
                </div>
                <div className="text-center" data-testid="stat-links">
                  <div className="text-2xl font-bold text-foreground">{links?.length ?? "—"}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">Links</div>
                </div>
                <div className="text-center" data-testid="stat-companies">
                  <div className="text-2xl font-bold text-foreground">5</div>
                  <div className="text-xs text-muted-foreground mt-0.5">Companies</div>
                </div>
              </div>
            </div>

            {/* Right — Photo */}
            <div className="flex justify-center lg:justify-end">
              <div className="relative">
                <div
                  className="absolute inset-0 rounded-2xl blur-2xl opacity-30"
                  style={{ background: "hsl(192 100% 55%)", transform: "scale(0.9) translateY(10px)" }}
                />
                <img
                  src="/images/jacob.png"
                  alt="Jacob Hyrum Nelson"
                  className="relative w-80 h-96 lg:w-96 lg:h-[480px] object-cover object-top rounded-2xl"
                  style={{
                    border: "1px solid rgba(255,255,255,0.12)",
                    boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
                  }}
                  data-testid="img-jacob"
                />
              </div>
            </div>
          </div>

          {/* Scroll hint */}
          <div className="flex justify-center mt-12 pb-8 animate-bounce">
            <ChevronDown className="w-5 h-5 text-muted-foreground" />
          </div>
        </div>
      </section>

      {/* Experience Strip */}
      <section ref={experienceRef} className="relative py-16 px-8" style={{ zIndex: 10 }} data-testid="section-experience">
        <div className="max-w-6xl mx-auto">
          <p className="text-center text-muted-foreground text-sm mb-10 uppercase tracking-widest font-medium">
            Experience Working At
          </p>

          <div className="flex flex-wrap items-center justify-center gap-y-4">
            {companies.map((company, index) => (
              <div key={company.id} className="flex items-center">
                <ExperienceItem company={company} />
                {index < companies.length - 1 && (
                  <div className="w-px h-12 bg-white/10 flex-shrink-0" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Projects */}
      {featuredProjects.length > 0 && (
        <section className="py-16 px-8" data-testid="section-featured-projects">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-foreground">Featured Projects</h2>
              <Link href="/projects">
                <button
                  className="flex items-center gap-1.5 text-sm font-medium transition-opacity cursor-pointer"
                  style={{ color: "hsl(192 100% 60%)" }}
                  data-testid="link-all-projects"
                >
                  View all <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {featuredProjects.map(project => (
                <div
                  key={project.id}
                  className="rounded-xl p-6"
                  style={{
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.08)",
                  }}
                  data-testid={`featured-project-${project.id}`}
                >
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-2">
                      <Star className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                      <span className="font-semibold text-foreground">{project.title}</span>
                    </div>
                    <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-emerald-900/40 text-emerald-400 flex-shrink-0">
                      {project.status}
                    </span>
                  </div>
                  <p className="text-sm text-foreground/60 mb-4 line-clamp-2">{project.description}</p>
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex flex-wrap gap-1.5">
                      {project.tags.slice(0, 3).map(tag => (
                        <span key={tag} className="text-xs px-2 py-0.5 rounded-full" style={{ background: "rgba(255,255,255,0.07)", color: "hsl(var(--foreground))" }}>
                          {tag}
                        </span>
                      ))}
                    </div>
                    {project.url && (
                      <a href={project.url} target="_blank" rel="noopener noreferrer">
                        <button
                          className="flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-full border transition-colors cursor-pointer"
                          style={{ borderColor: "rgba(255,255,255,0.15)", color: "hsl(var(--foreground))" }}
                          data-testid={`button-visit-${project.id}`}
                        >
                          <ExternalLink className="w-3 h-3" /> Visit
                        </button>
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Quick Links Row */}
      <section className="py-12 px-8 pb-20">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { href: "/projects", icon: FolderKanban, label: "Projects", count: projects?.length, sub: "What I've done" },
              { href: "/ideas", icon: Lightbulb, label: "Ideas", count: ideas?.length, sub: "What I'm thinking" },
              { href: "/links", icon: Link2, label: "Links", count: links?.length, sub: "Where I'm at" },
            ].map(item => (
              <Link key={item.href} href={item.href}>
                <div
                  className="rounded-xl p-5 cursor-pointer group transition-all duration-200"
                  style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}
                  data-testid={`quick-link-${item.label.toLowerCase()}`}
                  onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.background = "rgba(255,255,255,0.07)"; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.background = "rgba(255,255,255,0.03)"; }}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: "hsl(192 100% 55% / 0.15)" }}>
                      <item.icon className="w-4 h-4" style={{ color: "hsl(192 100% 60%)" }} />
                    </div>
                    <ArrowRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <div className="text-2xl font-bold text-foreground">{item.count ?? "—"}</div>
                  <div className="text-sm font-medium text-foreground mt-0.5">{item.label}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{item.sub}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
