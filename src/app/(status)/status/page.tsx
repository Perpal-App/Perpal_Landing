import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { Logo } from "@/components/ui/Logo";
import { footer, site, status } from "@/lib/content";
import { overallState, readCurrentStatus, unknownStatus, type ServiceState, type StatusSnapshot } from "@/lib/status.server";

export const metadata: Metadata = {
  title: "Perpal Status",
  description: "Live checks for Perpal on Solana mainnet.",
  alternates: { canonical: status.url },
  icons: { icon: "/brand/perpal-mark.png" },
};

const stateLabel = {
  operational: "Operational",
  degraded: "Degraded",
  unavailable: "Unavailable",
  unknown: "Unconfirmed",
} satisfies Record<ServiceState, string>;

/* Each headline reuses its state's own word, so the card and the rows below it
   name a state the same way. Kept short on purpose: at d3's 28px floor the card's
   text column is about 208px at a 320px viewport (280 content − 48 padding − 24
   for the dot and gap), and these all hold two lines there. */
const bannerLabel = {
  operational: "All services operational",
  degraded: "Some services degraded",
  unavailable: "Services unavailable",
  unknown: "Status unconfirmed",
} satisfies Record<ServiceState, string>;

const dotTone = {
  operational: "bg-emerald-700",
  degraded: "bg-amber-700",
  unavailable: "bg-red-700",
  unknown: "bg-muted",
} satisfies Record<ServiceState, string>;

const timeFormat = new Intl.DateTimeFormat("en", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
});

function StatusDot({ state, className = "size-2" }: { state: ServiceState; className?: string }) {
  return <span aria-hidden="true" className={`shrink-0 rounded-full ${dotTone[state]} ${className}`} />;
}

function StatusOverview({ snapshot, pending = false }: { snapshot: StatusSnapshot; pending?: boolean }) {
  const state = overallState(snapshot.services);
  return (
    <div aria-busy={pending}>
      {/* The page's one signature: the overall state, set in the display face on a
          white card that lifts off the sky band above it. */}
      <div
        role="status"
        className="flex items-center gap-3 rounded-3xl border border-line bg-paper px-6 py-7 shadow-pill sm:gap-4 sm:px-8 sm:py-9"
      >
        <StatusDot state={pending ? "unknown" : state} className="size-3" />
        <p className="font-display text-d3 text-ink">
          {pending ? "Checking services…" : bannerLabel[state]}
        </p>
      </div>

      <section aria-labelledby="services-heading" className="mt-12">
        <h2 id="services-heading" className="mb-4 font-ui text-lg font-semibold">Services</h2>
        <ul className="divide-y divide-line rounded-2xl border border-line">
          {snapshot.services.map((service) => (
            <li key={service.label} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 py-4 sm:px-6">
              <div className="min-w-0">
                <h3 className="font-ui text-base font-medium">{service.label}</h3>
                <p className="mt-1 text-sm text-muted">{service.detail}</p>
              </div>
              <span className="inline-flex shrink-0 items-center gap-2 font-ui text-sm font-medium">
                <StatusDot state={service.state} />
                {pending ? "Checking" : stateLabel[service.state]}
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <p className="nums font-ui text-sm text-muted">
            {snapshot.checkedAt === null ? pending ? "Running checks" : "No recent result" : (
              <>Last checked <time dateTime={new Date(snapshot.checkedAt).toISOString()}>
                {timeFormat.format(snapshot.checkedAt)} UTC
              </time></>
            )}
          </p>
          <form method="get">
            <button
              type="submit"
              className="inline-flex min-h-11 items-center rounded-xl border border-line-strong px-4 font-ui text-sm font-semibold text-ink transition-colors duration-200 ease-swift hover:border-ink"
            >
              Refresh
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}

async function CurrentStatus() {
  await connection();
  return <StatusOverview snapshot={await readCurrentStatus()} />;
}

export default function StatusPage() {
  return (
    <div className="min-h-svh">
      {/* The plate is `sky` because the card overlapping its lower edge is white,
          and only a field with real colour in it separates the two. `pb` is the
          band left below the header row; the card climbs 40px (48px from `sm`)
          of it through `main`'s negative margin, so both numbers move together. */}
      <header className="bg-sky pb-16 sm:pb-20">
        <div className="mx-auto flex min-h-16 max-w-3xl items-center justify-between gap-4 px-5 pt-3 sm:px-8">
          <h1 className="flex items-center gap-2 text-dusk">
            <Logo bold markClassName="size-7" wordClassName="text-2xl" />
            <span className="font-ui text-lg font-medium">Status</span>
          </h1>
          <a
            href={site.url}
            className="inline-flex min-h-11 items-center rounded-xl border border-dusk/25 px-4 font-ui text-sm font-semibold text-dusk transition-colors duration-200 ease-swift hover:border-dusk"
          >
            Website
          </a>
        </div>
      </header>

      <main className="mx-auto -mt-10 max-w-3xl px-5 pb-16 sm:-mt-12 sm:px-8">
        <Suspense fallback={<StatusOverview snapshot={unknownStatus()} pending />}>
          <CurrentStatus />
        </Suspense>

        <footer className="mt-12 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-line pt-6">
          <p className="max-w-md text-sm text-muted">
            Wallet approval and trade execution are outside these checks.
          </p>
          <a
            href={footer.email.href}
            className="inline-flex min-h-11 items-center font-ui text-sm font-semibold text-grape-deep transition-colors duration-200 ease-swift hover:text-ink"
          >
            Contact support
          </a>
        </footer>
      </main>
    </div>
  );
}
