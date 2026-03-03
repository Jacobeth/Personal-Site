import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Lock, LockOpen, X } from "lucide-react";
import { useAdmin } from "@/contexts/admin-context";
import { useToast } from "@/hooks/use-toast";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Projects", href: "/projects" },
  { label: "Ideas", href: "/ideas" },
  { label: "Links", href: "/links" },
];

export function TopNav() {
  const [location] = useLocation();
  const { isAdmin, login, logout } = useAdmin();
  const { toast } = useToast();
  const [showModal, setShowModal] = useState(false);
  const [password, setPassword] = useState("");
  const [isPending, setIsPending] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setIsPending(true);
    const ok = await login(password);
    setIsPending(false);
    if (ok) {
      setPassword("");
      setShowModal(false);
      toast({ title: "Admin mode enabled" });
    } else {
      toast({ title: "Incorrect password", variant: "destructive" });
    }
  }

  function handleLogout() {
    logout();
    toast({ title: "Admin mode disabled" });
  }

  return (
    <>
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

          <div className="w-px h-4 bg-white/10 mx-1" />

          {isAdmin ? (
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium text-emerald-400 hover:text-emerald-300 transition-colors duration-150"
              title="Disable admin mode"
              data-testid="button-admin-logout"
            >
              <LockOpen className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              onClick={() => setShowModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium text-foreground/40 hover:text-foreground/70 transition-colors duration-150"
              title="Admin login"
              data-testid="button-admin-login"
            >
              <Lock className="w-3.5 h-3.5" />
            </button>
          )}
        </nav>
      </header>

      {showModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center"
          style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)" }}
          onClick={(e) => { if (e.target === e.currentTarget) setShowModal(false); }}
        >
          <div
            className="w-full max-w-sm mx-4 rounded-2xl p-6"
            style={{ background: "rgb(12, 28, 60)", border: "1px solid rgba(255,255,255,0.1)" }}
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-semibold text-foreground">Admin Login</h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-muted-foreground hover:text-foreground transition-colors"
                data-testid="button-close-admin-modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleLogin} className="space-y-4">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                autoFocus
                className="w-full px-3 py-2 rounded-lg text-sm bg-white/5 border border-white/10 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
                data-testid="input-admin-password"
              />
              <button
                type="submit"
                disabled={isPending || !password}
                className="w-full py-2 rounded-lg text-sm font-medium bg-primary text-primary-foreground disabled:opacity-50 transition-opacity"
                data-testid="button-admin-submit"
              >
                {isPending ? "Checking..." : "Unlock"}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
