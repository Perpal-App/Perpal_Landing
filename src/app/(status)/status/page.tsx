import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { footer, site, status } from "@/lib/content";
import {
  overallState,
  readCurrentStatus,
  unknownStatus,
  type ServiceState,
  type StatusSnapshot,
} from "@/lib/status.server";

const appIcon = "/perpal-icon.png";

export const metadata: Metadata = {
  title: "Perpal Status",
  description: "Service status for Perpal on Solana mainnet.",
  alternates: { canonical: status.url },
  icons: { icon: appIcon },
};

const stateLabel = {
  operational: "Operational",
  degraded: "Degraded",
  unavailable: "Unavailable",
  unknown: "Unconfirmed",
} satisfies Record<ServiceState, string>;

/* At d3's 28px floor the card's text column is 280 − 48 (card padding) = 232px
   at a 320px viewport. "operational", the longest word, sets near 6em = 168px in
   Dürer, so each label wraps only between words. */
const summaryLabel = {
  operational: "All services operational",
  degraded: "Some services degraded",
  unavailable: "Services unavailable",
  unknown: "Status unconfirmed",
} satisfies Record<ServiceState, string>;

const stateTone = {
  operational: "bg-fern",
  degraded: "bg-ochre",
  unavailable: "bg-brick",
  unknown: "bg-muted",
} satisfies Record<ServiceState, string>;

const timeFormat = new Intl.DateTimeFormat("en", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
});

/* One outline construction for both secondary links, tinted for its ground:
   `dusk` on the sky band (9.6:1), `ink` on paper. */
const outlineLink =
  "inline-flex min-h-11 items-center rounded-xl border px-4 font-ui text-sm font-semibold transition-colors duration-200 ease-swift";

function StatusDot({ state }: { state: ServiceState }) {
  return <span aria-hidden="true" className={`size-2 shrink-0 rounded-full ${stateTone[state]}`} />;
}

function StatusOverview({ snapshot, pending = false }: { snapshot: StatusSnapshot; pending?: boolean }) {
  const state = pending ? "unknown" : overallState(snapshot.services);
  const checkedAt = snapshot.checkedAt === null ? null : new Date(snapshot.checkedAt);

  return (
    <div aria-busy={pending}>
      {/* The signature: the overall state in the display face on a white card
          lifting off the sky band. The freshness time and Refresh sit with it,
          because they qualify this statement and not any one row. */}
      <section
        role="status"
        aria-labelledby="status-summary"
        className="grid gap-6 rounded-3xl border border-line bg-paper p-6 shadow-pill sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-8 sm:p-8"
      >
        <div className="min-w-0">
          <h2 id="status-summary" className="font-display text-d3 text-ink">
            {/* Inline rather than a flex sibling, so `vertical-align: middle`
                centres it on the lowercase of the first line at any wrap, and
                sized in em so it scales with the step. */}
            <span
              aria-hidden="true"
              className={`mr-[0.35em] inline-block size-[0.28em] rounded-full align-middle ${stateTone[state]}`}
            />
            {pending ? "Checking services…" : summaryLabel[state]}
          </h2>
          <p className="nums mt-3 font-ui text-sm text-muted">
            {checkedAt === null ? pending ? "Running checks" : "No recent result" : (
              <>Last checked <time dateTime={checkedAt.toISOString()}>{timeFormat.format(checkedAt)} UTC</time></>
            )}
          </p>
        </div>
        <form method="get" className="justify-self-start sm:justify-self-end">
          <Button type="submit" size="sm" magnetic={false} disabled={pending}>
            Refresh
          </Button>
        </form>
      </section>

      <section aria-labelledby="services-heading" className="mt-12">
        <h2 id="services-heading" className="mb-4 font-ui text-lg font-semibold">Services</h2>
        <ul className="divide-y divide-line rounded-2xl border border-line">
          {snapshot.services.map((service) => (
            <li
              key={service.label}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 px-5 py-4 sm:gap-x-6 sm:px-6"
            >
              <div className="min-w-0">
                <h3 className="font-ui text-base font-medium">{service.label}</h3>
                <p className="mt-1 text-sm text-muted">{service.detail}</p>
              </div>
              <span className="inline-flex items-center gap-2 font-ui text-sm font-medium">
                <StatusDot state={pending ? "unknown" : service.state} />
                {pending ? "Checking" : stateLabel[service.state]}
              </span>
            </li>
          ))}
        </ul>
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
    <div className="min-h-svh bg-paper">
      {/* `sky` because the card overlapping its lower edge is white, and only a
          field with real colour in it separates the two. `pb` is the band left
          under the header row; the card climbs 40px (48px from `sm`) of it
          through `main`'s negative margin, so the two numbers move together. */}
      <header className="bg-sky pb-16 sm:pb-20">
        <div className="mx-auto flex min-h-20 max-w-3xl items-center justify-between gap-4 px-5 sm:px-8">
          <h1 className="flex items-center gap-2.5 text-dusk">
            <Logo bold markClassName="size-7" wordClassName="text-2xl" />
            <span className="font-ui text-lg font-medium">Status</span>
          </h1>
          <a href={site.url} className={`${outlineLink} border-dusk/30 text-dusk hover:border-dusk`}>
            Website
          </a>
        </div>
      </header>

      <main className="mx-auto -mt-10 max-w-3xl px-5 pb-16 sm:-mt-12 sm:px-8">
        <Suspense fallback={<StatusOverview snapshot={unknownStatus()} pending />}>
          <CurrentStatus />
        </Suspense>

        <footer className="mt-12 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-line pt-6">
          <p className="text-sm text-muted">Read-only checks for the services listed above.</p>
          <a href={footer.email.href} className={`${outlineLink} border-line-strong text-ink hover:border-ink`}>
            Contact support
          </a>
        </footer>
      </main>
    </div>
  );
}
