"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  HeartHandshake,
  LogOut,
  Menu,
  PlusCircle,
  Settings,
  UserRound,
  X,
  ClipboardList,
} from "lucide-react";
import { signOut, useSession } from "@/lib/auth-client";
import { clearTokenCache } from "@/lib/api";
import { buttonVariants } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserAvatar } from "@/components/user-avatar";
import { useToast } from "@/components/toast-provider";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/upcoming-events", label: "Upcoming Events" },
];

const profileLinks = [
  { href: "/profile", label: "Profile", icon: UserRound },
  { href: "/create-event", label: "Create Event", icon: PlusCircle },
  { href: "/manage-events", label: "Manage Events", icon: Settings },
  { href: "/joined-events", label: "Joined Events", icon: ClipboardList },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data, isPending } = useSession();
  const { success, error } = useToast();
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [dropdownOpen, setDropdownOpen] = React.useState(false);
  const [loggingOut, setLoggingOut] = React.useState(false);
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  const user = data?.user;

  const closeMenus = () => {
    setMenuOpen(false);
    setDropdownOpen(false);
  };

  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await signOut();
      clearTokenCache();
      success("Logged out", "You have been signed out of Kindora.");
      setDropdownOpen(false);
      router.push("/");
      router.refresh();
    } catch {
      error("Logout failed", "Please try again.");
    } finally {
      setLoggingOut(false);
    }
  }

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <nav className="section-container flex h-16 items-center justify-between gap-4">
        <Link href="/" onClick={closeMenus} className="flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <HeartHandshake className="size-5" aria-hidden="true" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-xl font-bold tracking-tight text-foreground">Kindora</span>
            <span className="mt-0.5 hidden text-[11px] font-medium text-muted-foreground sm:block">
              Small Actions, Meaningful Change
            </span>
          </span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={closeMenus}
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive(link.href)
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />

          {isPending ? (
            <>
              <div
                className="size-9 animate-pulse rounded-full bg-muted sm:hidden"
                aria-hidden="true"
              />
              <div
                className="hidden h-8 w-16 animate-pulse rounded-lg bg-muted sm:block"
                aria-hidden="true"
              />
              <div
                className="hidden h-8 w-20 animate-pulse rounded-lg bg-muted sm:block"
                aria-hidden="true"
              />
            </>
          ) : user ? (
            <div className="relative" ref={dropdownRef}>
              <div className="group relative">
                <button
                  type="button"
                  onClick={() => setDropdownOpen((open) => !open)}
                  aria-haspopup="menu"
                  aria-expanded={dropdownOpen}
                  aria-label="Open profile menu"
                  className="flex items-center gap-1.5 rounded-full p-0.5 transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <UserAvatar name={user.name || "Kindora User"} image={user.image} />
                  <ChevronDown className="hidden size-4 text-muted-foreground sm:block" />
                </button>
                <span
                  role="tooltip"
                  className="pointer-events-none absolute top-full left-1/2 z-50 mt-2 -translate-x-1/2 whitespace-nowrap rounded-md border border-border bg-card px-2.5 py-1 text-xs font-medium text-card-foreground opacity-0 shadow-md transition-opacity group-hover:opacity-100"
                >
                  {user.name || "Kindora User"}
                </span>
              </div>

              {dropdownOpen ? (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-56 overflow-hidden rounded-xl border border-border bg-card p-1.5 text-card-foreground shadow-xl"
                >
                  <div className="mb-1 border-b border-border px-3 py-2.5">
                    <p className="truncate text-sm font-semibold">{user.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                  </div>
                  {profileLinks.map((link) => {
                    const Icon = link.icon;
                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        role="menuitem"
                        onClick={closeMenus}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-foreground transition-colors hover:bg-muted"
                      >
                        <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
                        {link.label}
                      </Link>
                    );
                  })}
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="mt-1 flex w-full items-center gap-2.5 rounded-lg border-t border-border px-3 py-2 text-sm text-destructive transition-colors hover:bg-destructive/10 disabled:opacity-60"
                  >
                    <LogOut className="size-4" aria-hidden="true" />
                    {loggingOut ? "Logging out..." : "Logout"}
                  </button>
                </div>
              ) : null}
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                href="/login"
                onClick={closeMenus}
                className={cn(buttonVariants({ variant: "default", size: "sm" }), "px-4")}
              >
                Login
              </Link>
              <Link
                href="/register"
                onClick={closeMenus}
                className={cn(buttonVariants({ variant: "outline", size: "sm" }), "px-4")}
              >
                Register
              </Link>
            </div>
          )}

          <button
            type="button"
            className="inline-flex size-9 items-center justify-center rounded-full border border-border bg-background md:hidden"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </nav>

      {menuOpen ? (
        <div className="border-t border-border bg-background px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={closeMenus}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium",
                  isActive(link.href)
                    ? "bg-primary/10 text-primary"
                    : "text-foreground hover:bg-muted"
                )}
              >
                {link.label}
              </Link>
            ))}
            {user ? (
              <>
                <div className="my-2 border-t border-border" />
                {profileLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={closeMenus}
                    className="rounded-lg px-3 py-2 text-sm font-medium text-foreground hover:bg-muted"
                  >
                    {link.label}
                  </Link>
                ))}
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="rounded-lg px-3 py-2 text-left text-sm font-medium text-destructive hover:bg-destructive/10"
                >
                  {loggingOut ? "Logging out..." : "Logout"}
                </button>
              </>
            ) : (
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  onClick={closeMenus}
                  className={cn(
                    buttonVariants({ variant: "default", size: "default" }),
                    "h-10 w-full"
                  )}
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={closeMenus}
                  className={cn(
                    buttonVariants({ variant: "outline", size: "default" }),
                    "h-10 w-full"
                  )}
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}
