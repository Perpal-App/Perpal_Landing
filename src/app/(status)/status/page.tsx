import type { Metadata } from "next";
import Image from "next/image";
import { connection } from "next/server";
import { Suspense } from "react";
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

const summaryLabel = {
  operational: "All services operational",
  degraded: "Some services degraded",
  unavailable: "Services unavailable",
  unknown: "Status unconfirmed",
} satisfies Record<ServiceState, string>;

const stateTone = {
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

const control = "inline-flex min-h-11 items-center justify-center rounded-lg px-4 font-ui text-sm font-semibold motion-safe:transition-colors motion-safe:duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-grape-deep";
const secondaryControl = `${control} border border-line-strong bg-paper text-ink hover:bg-surface`;
const primaryControl = `${control} bg-grape-deep text-paper hover:bg-dusk disabled:cursor-wait disabled:bg-surface-raised disabled:text-muted`;

function StatusDot({ state }: { state: ServiceState }) {
  return <span aria-hidden="true" className={`size-2 shrink-0 rounded-full ${stateTone[state]}`} />;
}

function StatusOverview({ snapshot, pending = false }: { snapshot: StatusSnapshot; pending?: boolean }) {
  const state = overallState(snapshot.services);
  const checkedAt = snapshot.checkedAt === null ? null : new Date(snapshot.checkedAt);

  return (
    <div aria-busy={pending}>
      <section
        aria-labelledby="status-summary"
        className="flex flex-col items-start justify-between gap-5 rounded-2xl border border-line bg-paper p-5 sm:flex-row sm:items-center sm:p-7"
      >
        <div role="status" className="min-w-0">
          <div className="flex items-center gap-3">
            <StatusDot state={pending ? "unknown" : state} />
            <h2 id="status-summary" className="font-ui text-xl font-semibold tracking-tight sm:text-2xl">
              {pending ? "Checking services…" : summaryLabel[state]}
            </h2>
          </div>
          <p className="nums mt-2 font-ui text-sm text-muted">
            {checkedAt === null ? pending ? "Running checks" : "No recent result" : (
              <>Last checked <time dateTime={checkedAt.toISOString()}>{timeFormat.format(checkedAt)} UTC</time></>
            )}
          </p>
        </div>
        <form method="get" className="shrink-0">
          <button type="submit" disabled={pending} className={primaryControl}>
            Refresh status
          </button>
        </form>
      </section>

      <section aria-labelledby="services-heading" className="mt-9">
        <h2 id="services-heading" className="mb-3 font-ui text-lg font-semibold">Monitored services</h2>
        <ul className="divide-y divide-line rounded-xl border border-line bg-paper">
          {snapshot.services.map((service) => (
            <li key={service.label} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 px-4 py-4 sm:gap-x-6 sm:px-6">
              <div className="min-w-0">
                <h3 className="font-ui text-sm font-semibold sm:text-base">{service.label}</h3>
                <p className="mt-1 text-sm text-muted">{service.detail}</p>
              </div>
              <span className="inline-flex items-center gap-2 font-ui text-sm font-medium">
                <StatusDot state={service.state} />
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
    <div className="min-h-svh bg-paper-dim">
      <header className="border-b border-line bg-paper">
        <div className="mx-auto flex min-h-20 max-w-4xl flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 py-3 sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Image src={appIcon} alt="" width={44} height={44} unoptimized className="shrink-0" />
            <div className="min-w-0">
              <h1 className="font-ui text-lg font-semibold leading-tight text-ink sm:text-xl">Perpal Status</h1>
              <p className="mt-1 text-sm leading-tight text-muted">Solana mainnet</p>
            </div>
          </div>
          <a href={site.url} className={secondaryControl}>Perpal website</a>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 pt-7 pb-12 sm:px-8 sm:pt-10">
        <Suspense fallback={<StatusOverview snapshot={unknownStatus()} pending />}>
          <CurrentStatus />
        </Suspense>

        <footer className="mt-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-line pt-5">
          <p className="text-sm text-muted">Read-only checks for the services listed above.</p>
          <a href={footer.email.href} className={secondaryControl}>Contact support</a>
        </footer>
      </main>
    </div>
  );
}
