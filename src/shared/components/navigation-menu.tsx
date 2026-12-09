"use client"
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";

import { 
  NavigationMenu, 
  NavigationMenuContent, 
  NavigationMenuItem, 
  NavigationMenuLink, 
  NavigationMenuList, 
  NavigationMenuTrigger, 
  navigationMenuTriggerStyle
} from "@/components/ui/navigation-menu"
import { Button, buttonVariants } from "@/components/ui/button";

import { Menu, X } from "lucide-react";
import { SiGithub } from "@icons-pack/react-simple-icons";
import { usePathname } from "next/navigation";
import Image from "next/image";

import { ActiveSparkles } from "./nav-sparkles";

const components: { title: string; href: string; description: string }[] = [
  {
    title: "Release",
    href: "/release",
    description:
      "Release your feelings to the stars.",
  },
  {
    title: "Unsent",
    href: "/unsent",
    description:
      "A collection of text messages that never reached their destination.",
  },
  {
    title: "Entries",
    href: "/entries",
    description:
      "Everything released so far.",
  },
]

const leadingLinks = [{ title: "Home", href: "/" }]

const trailingLinks = [
  { title: "Time Capsule", href: "/time-capsule" },
  { title: "Stardust", href: "/stardust" },
  { title: "FAQs", href: "/faqs" },
]

// Matches Tailwind's `md` breakpoint, where the desktop nav takes over.
const DESKTOP_QUERY = "(min-width: 48rem)"

function isActivePath(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function Header() {
  const pathname = usePathname();
  const panelId = useId();
  const panelRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  const [isOpen, setIsOpen] = useState(false)
  // Base UI's open dropdown item. Controlled so a route change can close it.
  const [menuValue, setMenuValue] = useState<string | null>(null)
  const [hasScrolled, setHasScrolled] = useState(false);

  // Close both menus on any route change, Back/Forward included. The header
  // lives in the root layout and stays mounted, so nothing else resets them.
  const [lastPathname, setLastPathname] = useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setIsOpen(false);
    setMenuValue(null);
  }

  const isBeginHereActive = components.some(({ href }) => isActivePath(pathname, href));

  useEffect(() => {
    const onScroll = () => {
      setHasScrolled(window.scrollY > 0);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const root = document.documentElement;
    const scrollY = window.scrollY;
    const previousOverflow = root.style.overflow;
    root.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setIsOpen(false);
      toggleRef.current?.focus();
    };

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (panelRef.current?.contains(target) || toggleRef.current?.contains(target)) return;
      setIsOpen(false);
    };

    const desktop = window.matchMedia(DESKTOP_QUERY);
    const onBreakpoint = () => {
      if (desktop.matches) setIsOpen(false);
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    desktop.addEventListener("change", onBreakpoint);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
      desktop.removeEventListener("change", onBreakpoint);
      root.style.overflow = previousOverflow;
      if (window.scrollY !== scrollY) window.scrollTo(0, scrollY);
    };
  }, [isOpen]);

  const closeMobileMenu = () => setIsOpen(false);

  return (
    <>
      <header 
        className={`px-4 w-full py-4 fixed top-0 flex justify-between md:justify-center items-center gap-3 lg:gap-6 z-60 transition-all duration-500 ease-in-out ${hasScrolled ? "shadow-sm bg-background" : "shadow-none"}`}
      >
        <Link href="/" aria-label="astryss home" className="hidden md:block relative rounded-base">
          <Image src="/assets/brand-logo-outlined.png" alt="" width={100} height={100} loading="eager" className="block h-16 w-auto"/>
        </Link>
        
        <NavigationMenu
          className="hidden md:flex"
          value={menuValue}
          onValueChange={(value) => setMenuValue(typeof value === "string" ? value : null)}
        >
          <NavigationMenuList>
            {leadingLinks.map((link) => (
              <TopLevelLink key={link.href} {...link} active={isActivePath(pathname, link.href)} />
            ))}
            <NavigationMenuItem value="begin-here">
              <NavigationMenuTrigger data-active={isBeginHereActive ? "" : undefined} className="relative">
                Begin Here
                {/* Around the label and chevron: the trigger's content box. */}
                {isBeginHereActive && <ActiveSparkles className="inset-x-4 inset-y-2" />}
              </NavigationMenuTrigger>
              <NavigationMenuContent>
                <ul className="grid w-full md:w-[400px] gap-2 p-2">
                  {components.map((component) => (
                    <ListItem
                      key={component.title}
                      title={component.title}
                      href={component.href}
                      active={isActivePath(pathname, component.href)}
                    >
                      {component.description}
                    </ListItem>
                  ))}
                </ul>
              </NavigationMenuContent>
            </NavigationMenuItem>
            {trailingLinks.map((link) => (
              <TopLevelLink key={link.href} {...link} active={isActivePath(pathname, link.href)} />
            ))}
          </NavigationMenuList>
        </NavigationMenu>
        
        <div className="md:hidden flex gap-2 items-center">
          <Button
            ref={toggleRef}
            variant="neutral"
            aria-label="Menu"
            aria-expanded={isOpen}
            aria-controls={panelId}
            onClick={() => setIsOpen((open) => !open)}
          >
            {isOpen ? <X size={32} aria-hidden /> : <Menu size={32} aria-hidden />}
          </Button>
        </div>

        <Link
          href="https://github.com/acethekawaii/astryss-frontend"
          target="_blank"
          rel="noopener noreferrer"
          className={buttonVariants({ variant: "neutral", className: "cursor-pointer" })}
        >
          2 Stars
          <SiGithub aria-hidden />
        </Link>

        <nav
          ref={panelRef}
          id={panelId}
          aria-label="Main"
          hidden={!isOpen}
          className="md:hidden main-container bg-background py-4 absolute inset-x-0 top-full h-[calc(100dvh-100%)] overflow-y-auto overscroll-contain"
        >
          <h1 className="font-thin opacity-75">Menu</h1>
          <ul className="text-2xl space-y-4">
            {leadingLinks.map((link) => (
              <MobileLink key={link.href} {...link} active={isActivePath(pathname, link.href)} onNavigate={closeMobileMenu} />
            ))}
          </ul>

          <h1 className="font-thin opacity-75 mt-8">Begin Here</h1>
          <ul className="text-2xl mt-2 space-y-4">
            {components.map((link) => (
              <MobileLink key={link.href} {...link} active={isActivePath(pathname, link.href)} onNavigate={closeMobileMenu} />
            ))}
          </ul>

          <ul className="text-2xl mt-8 space-y-4">
            {trailingLinks.map((link) => (
              <MobileLink key={link.href} {...link} active={isActivePath(pathname, link.href)} onNavigate={closeMobileMenu} />
            ))}
          </ul>
        </nav>
      </header>
    </>
  )
}

/** The label text, with the active-page sparkles around it when `active`. */
function ActiveLabel({ active, children }: { active: boolean; children: React.ReactNode }) {
  return (
    <span className="relative">
      {children}
      {active && <ActiveSparkles />}
    </span>
  )
}

interface NavLinkProps {
  title: string;
  href: string;
  active: boolean;
}

function TopLevelLink({ title, href, active }: NavLinkProps) {
  return (
    <NavigationMenuItem>
      <NavigationMenuLink render={<Link href={href} />} active={active} className={navigationMenuTriggerStyle()}>
        <ActiveLabel active={active}>{title}</ActiveLabel>
      </NavigationMenuLink>
    </NavigationMenuItem>
  )
}

function MobileLink({ title, href, active, onNavigate }: NavLinkProps & { onNavigate: () => void }) {
  return (
    <li>
      <Link
        href={href}
        aria-current={active ? "page" : undefined}
        onClick={onNavigate}
      >
        <ActiveLabel active={active}>{title}</ActiveLabel>
      </Link>
    </li>
  )
}

interface ListItemProps {
  title: string;
  children: React.ReactNode;
  href: string;
  active: boolean;
}

function ListItem({ title, children, href, active }: ListItemProps) {
  return (
    <li>
      <NavigationMenuLink
        render={<Link href={href} />}
        active={active}
        closeOnClick
        className="block text-main-foreground select-none space-y-1 rounded-base border-2 border-transparent p-3 leading-none no-underline outline-hidden transition-colors hover:border-border"
      >
        <div className="text-base font-heading leading-none">
          <ActiveLabel active={active}>{title}</ActiveLabel>
        </div>
        <p className="font-base line-clamp-2 text-sm leading-snug">
          {children}
        </p>
      </NavigationMenuLink>
    </li>
  )
}
ListItem.displayName = "ListItem"
