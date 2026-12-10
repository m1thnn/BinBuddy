import { Link, useLocation } from "wouter";
import {
  BarChart3,
  BookOpen,
  ChevronRight,
  CircleUserRound,
  Leaf,
  MapPin,
  Menu,
  Plus,
  QrCode,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { useState } from "react";

type NavItem = { href: string; label: string; icon: typeof BarChart3; section?: string };

const primaryNav: NavItem[] = [
  { href: "/", label: "Overview", icon: BarChart3, section: "Workspace" },
  { href: "/report", label: "Report a problem", icon: Plus },
  { href: "/track", label: "Track reports", icon: Search },
  { href: "/locations", label: "Dustbin locations", icon: MapPin, section: "Campus" },
  { href: "/guide", label: "Segregation guide", icon: BookOpen },
  { href: "/eco-points", label: "Eco Points", icon: Sparkles, section: "Participation" },
  { href: "/admin", label: "Admin dashboard", icon: ShieldCheck, section: "Staff" },
];

export function BinBuddyLayout({ children, role = "student" }: { children: React.ReactNode; role?: "student" | "admin" }) {
  const [location] = useLocation();
  const [open, setOpen] = useState(false);

  return (
    <div className="bb-app">
      <div className={`bb-sidebar-overlay ${open ? "is-visible" : ""}`} onClick={() => setOpen(false)} />
      <aside className={`bb-sidebar ${open ? "is-open" : ""}`}>
        <div className="bb-brand-row">
          <Link href="/" className="bb-brand" onClick={() => setOpen(false)}>
            <span className="bb-brand-mark"><Leaf size={19} strokeWidth={2.5} /></span>
            <span><strong>BinBuddy</strong><small>Campus care system</small></span>
          </Link>
          <button className="bb-icon-button bb-mobile-close" onClick={() => setOpen(false)} aria-label="Close navigation"><X size={18} /></button>
        </div>

        <div className="bb-demo-strip"><span className="bb-live-dot" /> Demo mode <span>Sample campus data</span></div>

        <nav className="bb-nav" aria-label="Primary navigation">
          {primaryNav.map((item, index) => {
            const Icon = item.icon;
            const active = item.href === "/" ? location === "/" : location.startsWith(item.href);
            return (
              <div key={item.href}>
                {item.section && (index > 0 || item.section === "Workspace") ? <p className="bb-nav-label">{item.section}</p> : null}
                <Link href={item.href} onClick={() => setOpen(false)} className={`bb-nav-link ${active ? "active" : ""}`}>
                  <Icon size={17} strokeWidth={active ? 2.3 : 1.9} />
                  <span>{item.label}</span>
                  {active ? <ChevronRight className="bb-nav-chevron" size={15} /> : null}
                </Link>
              </div>
            );
          })}
        </nav>

        <div className="bb-sidebar-bottom">
          <div className="bb-qr-card">
            <div className="bb-qr-icon"><QrCode size={18} /></div>
            <div><strong>Scan a bin</strong><span>Report from the spot</span></div>
            <Link href="/report?bin=BB-NQ-03" onClick={() => setOpen(false)} aria-label="Open QR reporting"><ChevronRight size={16} /></Link>
          </div>
          <div className="bb-profile-mini">
            <span className="bb-avatar">{role === "admin" ? "HS" : "MP"}</span>
            <div><strong>{role === "admin" ? "Housekeeping staff" : "Mithun P"}</strong><span>{role === "admin" ? "Admin demo" : "Student account"}</span></div>
            <Link href="/login" aria-label="Open account"><CircleUserRound size={17} /></Link>
          </div>
        </div>
      </aside>

      <main className="bb-main">
        <header className="bb-topbar">
          <button className="bb-icon-button bb-menu-button" onClick={() => setOpen(true)} aria-label="Open navigation"><Menu size={20} /></button>
          <div className="bb-breadcrumb"><span>BinBuddy</span><ChevronRight size={14} /><strong>{pageTitle(location)}</strong></div>
          <div className="bb-topbar-actions">
            <span className="bb-desktop-only bb-data-note"><span className="bb-live-dot" /> Data refreshes every 15 min</span>
            <Link className="bb-profile-top" href="/login"><span className="bb-avatar">{role === "admin" ? "HS" : "MP"}</span><span className="bb-desktop-only">{role === "admin" ? "Staff view" : "Mithun P"}</span></Link>
          </div>
        </header>
        <div className="bb-content">{children}</div>
      </main>
    </div>
  );
}

function pageTitle(path: string) {
  if (path.startsWith("/report")) return "Report a problem";
  if (path.startsWith("/track")) return "Track reports";
  if (path.startsWith("/locations")) return "Dustbin locations";
  if (path.startsWith("/guide")) return "Segregation guide";
  if (path.startsWith("/eco-points")) return "Eco Points";
  if (path.startsWith("/admin")) return "Admin dashboard";
  return "Overview";
}
