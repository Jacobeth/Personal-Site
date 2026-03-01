import { Link, useLocation } from "wouter";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Projects", href: "/projects" },
  { label: "Ideas", href: "/ideas" },
  { label: "Links", href: "/links" },
];

export function TopNav() {
  const [location] = useLocation();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 flex items-center justify-center py-4 px-6">
      <nav
        className="flex items-center gap-1 rounded-full px-2 py-1.5"
        style={{
          background: "rgba(8, 20, 45, 0.70)",
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
          border: "1px solid rgba(255,255,255,0.08)",
          boxShadow: "0 4px 32px rgba(0,0,0,0.4)",
        }}
        data-testid="top-nav"
      >
        {navLinks.map(({ label, href }) => {
          const isActive = href === "/" ? location === "/" : location.startsWith(href);
          return (
            <Link key={href} href={href}>
              <span
                className={`
                  relative px-5 py-1.5 rounded-full text-sm font-medium cursor-pointer transition-colors duration-150
                  ${isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground/70 hover:text-foreground"
                  }
                `}
                data-testid={`nav-${label.toLowerCase()}`}
              >
                {label}
              </span>
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
