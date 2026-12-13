"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Menu, Search, LogOut, Shirt, ShoppingBag, User, X } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { useCart } from "@/components/cart/cart-provider";
import { Button } from "@/components/ui/button";
import { OrdersMenu } from "./orders-menu";

const LINKS = [
  { href: "/about", label: "About us" },
  { href: "/contact", label: "Contact" },
];

function AccountArea({ onNavigate }: { onNavigate?: () => void }) {
  const { user, status, logout } = useAuth();
  const router = useRouter();

  if (status === "loading") {
    return <span className="h-10 w-36 animate-pulse rounded-full border-2 border-ink bg-muted" aria-busy aria-label="Loading account" />;
  }

  if (!user) {
    return (
      <Button nativeButton={false} render={<Link href="/login" />} onClick={onNavigate}>
        <User /> Log in / Sign up
      </Button>
    );
  }

  const firstName = user.name.split(" ")[0];
  return (
    <div className="flex items-center gap-2">
      <span
        title={user.email}
        className="sticker flex h-10 max-w-40 items-center gap-2 bg-lime px-4 text-sm font-extrabold"
      >
        <User className="size-4 shrink-0" />
        <span className="truncate">Hi, {firstName}</span>
      </span>
      <Button
        variant="outline"
        onClick={async () => {
          onNavigate?.();
          await logout();
          router.replace("/");
          router.refresh();
        }}
      >
        <LogOut /> Logout
      </Button>
    </div>
  );
}

export function Navbar() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { count } = useCart();
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-50 border-b-2 border-ink bg-background/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="font-heading text-2xl font-extrabold tracking-tighter sm:text-3xl">
          loom<span className="text-pink">line*</span>
        </Link>

        <nav className="ml-6 hidden items-center gap-1 md:flex">
          <Button variant="secondary" nativeButton={false} render={<Link href="/products" />}>
            <Shirt /> Products
          </Button>
          {LINKS.map((l) => (
            <Button key={l.href} variant="ghost" nativeButton={false} render={<Link href={l.href} />}>
              {l.label}
            </Button>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {searchOpen ? (
            <form action="/products" className="flex items-center gap-2" role="search">
              <input
                autoFocus
                name="q"
                placeholder="search fits..."
                className="h-10 w-32 rounded-full border-2 border-ink bg-card px-4 text-sm font-medium shadow-pop outline-none focus:ring-4 focus:ring-sky/50 sm:w-56"
              />
              <Button type="button" size="icon" variant="outline" aria-label="Close search" onClick={() => setSearchOpen(false)}>
                <X />
              </Button>
            </form>
          ) : (
            <Button size="icon" variant="outline" aria-label="Search" onClick={() => setSearchOpen(true)}>
              <Search />
            </Button>
          )}

          <Button
            variant="outline"
            className="relative"
            aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}
            nativeButton={false}
            render={<Link href="/cart" />}
          >
            <ShoppingBag />
            <span className="hidden sm:inline">Cart</span>
            <span className="absolute -right-2 -top-2 grid size-5 place-items-center rounded-full border-2 border-ink bg-sun text-[10px] font-extrabold">
              {count > 9 ? "9+" : count}
            </span>
          </Button>

          {user && (
            <div className="hidden md:block">
              <OrdersMenu />
            </div>
          )}
          <div className="hidden lg:block">
            <AccountArea />
          </div>

          <Button size="icon" variant="outline" className="md:hidden" aria-label="Menu" onClick={() => setMenuOpen((o) => !o)}>
            {menuOpen ? <X /> : <Menu />}
          </Button>
        </div>
      </div>

      {menuOpen && (
        <div className="flex flex-col gap-2 border-t-2 border-ink bg-sun p-4 md:hidden">
          <Link href="/products" onClick={() => setMenuOpen(false)} className="font-heading text-2xl font-extrabold uppercase">
            Products
          </Link>
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setMenuOpen(false)} className="font-heading text-2xl font-extrabold uppercase">
              {l.label}
            </Link>
          ))}
          {user && (
            <div className="mt-2">
              <OrdersMenu fullWidth />
            </div>
          )}
          <div className="mt-2">
            <AccountArea onNavigate={() => setMenuOpen(false)} />
          </div>
        </div>
      )}
    </header>
  );
}
