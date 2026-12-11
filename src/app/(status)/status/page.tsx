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

/* At d2's 36px floor the headline column is 280 − 20 (dot and gap) = 260px at a
   320px viewport. The longest word, "operational", sets near 6em = 216px in
   Dürer, so every label wraps between words and none overflows. */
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

/* Text links on the sky plate. No underline: both sit where navigation sits, in
   the header and footer rows, and Poppins 600 in `dusk` against Lexend body is
   what marks them as actions. `dusk` measures 9.6:1 on `sky`. */
const plateLink =
  "inline-flex min-h-11 items-center font-ui text-sm font-semibold text-dusk transition-opacity duration-200 ease-swift hover:opacity-70";

function StatusDot({ state, className = "size-2" }: { state: ServiceState; className?: string }) {
  return <span aria-hidden="true" className={`shrink-0 rounded-full ${stateTone[state]} ${className}`} />;
}

function StatusOverview({ snapshot, pending = false }: { snapshot: StatusSnapshot; pending?: boolean }) {
  const state = pending ? "unknown" : overallState(snapshot.services);
  const checkedAt = snapshot.checkedAt === null ? null : new Date(snapshot.checkedAt);

  return (
    <div aria-busy={pending}>
      {/* The signature: the overall state as a display statement on the field,
          the same composition as the marketing hero. The dot is optically
          centred on the first line's x-height rather than the line box: d2 leads
          at 1.06, so 0.5em down lands it on the lowercase body. */}
      <div role="status">
        <div className="flex items-start gap-3 sm:gap-4">
          <StatusDot state={state} className="mt-[0.5em] size-3 text-d2 sm:size-3.5" />
          <h2 className="font-display text-d2 text-dusk display-bold">
            {pending ? "Checking services…" : summaryLabel[state]}
          </h2>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <p className="nums font-ui text-sm text-dusk">
            {checkedAt === null ? pending ? "Running checks" : "No recent result" : (
              <>Last checked <time dateTime={checkedAt.toISOString()}>{timeFormat.format(checkedAt)} UTC</time></>
            )}
          </p>
          <form method="get">
            <Button type="submit" size="sm" magnetic={false} disabled={pending}>
              Refresh
            </Button>
          </form>
        </div>
      </div>

      {/* White on `sky` is the separation; no border or shadow is needed. */}
      <section aria-labelledby="services-heading" className="mt-12 sm:mt-16">
        <h2 id="services-heading" className="sr-only">Services</h2>
        <ul className="divide-y divide-line rounded-3xl bg-paper">
          {snapshot.services.map((service) => (
            <li
              key={service.label}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 px-5 py-5 sm:gap-x-6 sm:px-8"
            >
              <div className="min-w-0">
                <h3 className="font-ui text-base font-medium text-ink">{service.label}</h3>
                <p className="mt-1 text-sm text-muted">{service.detail}</p>
              </div>
              <span className="inline-flex items-center gap-2 font-ui text-sm font-medium text-ink">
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
    <div className="flex min-h-svh flex-col bg-sky">
      <header className="mx-auto flex w-full max-w-4xl flex-wrap items-center justify-between gap-x-4 px-5 pt-4 sm:px-8 sm:pt-6">
        <h1 className="flex items-center gap-2 text-dusk">
          <Logo bold markClassName="size-7" wordClassName="text-2xl" />
          <span className="font-ui text-lg font-medium">Status</span>
        </h1>
        <a href={site.url} className={plateLink}>Website</a>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-5 pt-12 pb-12 sm:px-8 sm:pt-20">
        <Suspense fallback={<StatusOverview snapshot={unknownStatus()} pending />}>
          <CurrentStatus />
        </Suspense>
      </main>

      <footer className="mx-auto flex w-full max-w-4xl flex-wrap items-center justify-between gap-x-6 px-5 pb-6 sm:px-8">
        <p className="py-3 text-sm text-dusk">Read-only checks for the services listed above.</p>
        <a href={footer.email.href} className={plateLink}>Contact support</a>
      </footer>
    </div>
  );
}
