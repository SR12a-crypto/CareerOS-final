import { Link, useLocation } from "wouter";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useState } from "react";

export function Brand({ light = false }: { light?: boolean }) {
  return (
    <Link
      href="/"
      className={`brand ${light ? "brand-light" : ""}`}
      aria-label="Career OS home"
    >
      <span className="brand-orbit">
        <span />
      </span>
      <span>
        career<span className="brand-os">os</span>
      </span>
      <sup>®</sup>
    </Link>
  );
}
export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [location] = useLocation();
  return (
    <header className="site-header">
      <Brand />
      <nav
        aria-label="Main navigation"
        className={open ? "nav-links nav-open" : "nav-links"}
      >
        <Link
          className={location === "/explore" ? "active" : ""}
          href="/explore"
          onClick={() => setOpen(false)}
        >
          Explore careers
        </Link>
        <a href="/#how-it-works" onClick={() => setOpen(false)}>
          How it works
        </a>
        <Link
          className={location === "/workspace" ? "active" : ""}
          href="/workspace?tab=coach"
          onClick={() => setOpen(false)}
        >
          Your AI coach <span className="nav-dot" />
        </Link>
      </nav>
      <Link href="/discover" className="nav-cta">
        Find my direction <ArrowUpRight size={16} />
      </Link>
      <button
        className="mobile-menu icon-button"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {open ? <X /> : <Menu />}
      </button>
    </header>
  );
}
export function SiteFooter() {
  return (
    <footer className="site-footer">
      <Brand />
      <span>A little clarity. A lot of possibility.</span>
      <div>
        <Link href="/workspace?tab=privacy">Your data & privacy</Link>
        <small>Made for your next chapter.</small>
      </div>
    </footer>
  );
}
