import { Suspense } from "react";
import { Footer } from "./footer";
import { Navbar } from "./navbar";
import { SwitchLink } from "./switch-link";

export function AuthShell({
  title,
  subtitle,
  emoji,
  accent,
  children,
  switchText,
  switchLabel,
  switchHref,
}: {
  title: string;
  subtitle: string;
  emoji: string;
  accent: string;
  children: React.ReactNode;
  switchText: string;
  switchLabel: string;
  switchHref: string;
}) {
  return (
    <>
      <Navbar />
      <main className="mx-auto grid w-full max-w-5xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 md:items-center md:py-20">
        <div className={`${accent} relative hidden aspect-square place-items-center overflow-hidden rounded-3xl border-2 border-ink shadow-pop-lg md:grid`}>
          <span className="animate-floaty text-[10rem] [--r:-6deg]">{emoji}</span>
          <span className="sticker absolute left-5 top-5 -rotate-6 bg-card px-4 py-1.5 text-sm font-extrabold">members only 🔒</span>
          <span className="sticker absolute bottom-6 right-5 rotate-3 bg-sun px-4 py-1.5 text-sm font-extrabold">10% off 1st order</span>
        </div>

        <div>
          <h1 className="font-heading text-5xl font-extrabold uppercase leading-none tracking-tighter sm:text-6xl">{title}</h1>
          <p className="mt-3 font-medium text-muted-foreground">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <p className="mt-8 text-sm font-medium">
            {switchText}{" "}
            <Suspense fallback={switchLabel}>
              <SwitchLink href={switchHref}>{switchLabel}</SwitchLink>
            </Suspense>
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
