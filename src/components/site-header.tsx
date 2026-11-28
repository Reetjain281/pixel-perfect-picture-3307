import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowUpRight, Moon, Sun, Menu, X, GraduationCap, LogOut } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useAccount } from "@/components/account-provider";
import { supabase } from "@/integrations/supabase/client";
export function SiteHeader() {
  const { user, dark, toggleTheme } = useAccount();
  const [open, setOpen] = useState(false);
  const path = useRouterState({ select: (s) => s.location.pathname });
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link to="/" className="brand">
          <span className="brand-mark">
            <GraduationCap />
          </span>
          Intern<span className="text-primary">Match</span>
          <span className="brand-dot">.</span>
        </Link>
        <nav className={open ? "main-nav is-open" : "main-nav"} aria-label="Main navigation">
          <Link to="/" className={path === "/" ? "active" : ""} onClick={() => setOpen(false)}>
            Home
          </Link>
          <Link
            to="/dashboard"
            className={path === "/dashboard" ? "active" : ""}
            onClick={() => setOpen(false)}
          >
            Find internships
          </Link>
          <Link
            to="/profile"
            className={path === "/profile" ? "active" : ""}
            onClick={() => setOpen(false)}
          >
            My profile
          </Link>
          <Link
            to="/applications"
            className={path === "/applications" ? "active" : ""}
            onClick={() => setOpen(false)}
          >
            My applications
          </Link>
        </nav>
        <div className="header-actions">
          <Button
            variant="ghost"
            size="icon"
            title={dark ? "Light theme" : "Dark theme"}
            aria-label={dark ? "Light theme" : "Dark theme"}
            onClick={toggleTheme}
          >
            {dark ? <Sun /> : <Moon />}
          </Button>
          {user ? (
            <Button
              variant="ghost"
              size="icon"
              title="Sign out"
              aria-label="Sign out"
              onClick={() => supabase.auth.signOut()}
            >
              <LogOut />
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost" className="login-link">
                <Link to="/auth">Log in</Link>
              </Button>
              <Button asChild className="header-cta">
                <Link to="/auth">
                  Get started <ArrowUpRight />
                </Link>
              </Button>
            </>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="mobile-menu"
            aria-label="Toggle navigation"
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </Button>
        </div>
      </div>
    </header>
  );
}
export function Footer() {
  return (
    <footer className="site-footer">
      <Link to="/" className="brand">
        <GraduationCap /> InternMatch<span className="text-primary">.</span>
      </Link>
      <p>A little direction. A big first step.</p>
      <span>© 2026 InternMatch</span>
    </footer>
  );
}
