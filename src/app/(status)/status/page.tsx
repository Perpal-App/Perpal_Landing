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

const bannerLabel = {
  operational: "All monitored services operational",
  degraded: "Some services need attention",
  unavailable: "Monitored services unavailable",
  unknown: "Status could not be confirmed",
} satisfies Record<ServiceState, string>;

const bannerTone = {
  operational: "border-emerald-200 bg-emerald-50 text-emerald-950",
  degraded: "border-amber-200 bg-amber-50 text-amber-950",
  unavailable: "border-red-200 bg-red-50 text-red-950",
  unknown: "border-line bg-surface text-ink",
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

function StatusDot({ state }: { state: ServiceState }) {
  return <span aria-hidden="true" className={`size-2 shrink-0 rounded-full ${dotTone[state]}`} />;
}

function StatusOverview({ snapshot, pending = false }: { snapshot: StatusSnapshot; pending?: boolean }) {
  const state = overallState(snapshot.services);
  return (
    <div aria-busy={pending} className="space-y-8">
      <div
        role="status"
        className={`flex items-center gap-3 rounded-2xl border px-5 py-5 font-ui text-base font-semibold sm:px-6 ${bannerTone[state]}`}
      >
        <StatusDot state={state} />
        {pending ? "Checking services…" : bannerLabel[state]}
      </div>

      <section aria-labelledby="services-heading">
        <h2 id="services-heading" className="mb-3 font-ui text-lg font-semibold">Services</h2>
        <ul className="divide-y divide-line rounded-2xl border border-line">
          {snapshot.services.map((service) => (
            <li key={service.label} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 py-4 sm:px-6">
              <div>
                <h3 className="font-ui text-sm font-semibold">{service.label}</h3>
                <p className="mt-1 text-sm text-muted">{service.detail}</p>
              </div>
              <span className="inline-flex items-center gap-2 font-ui text-sm text-ink">
                <StatusDot state={service.state} />
                {pending ? "Checking" : stateLabel[service.state]}
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4">
          <p className="text-sm text-muted">
            {snapshot.checkedAt === null ? pending ? "Running checks" : "No recent result" : (
              <>Last checked <time dateTime={new Date(snapshot.checkedAt).toISOString()}>
                {timeFormat.format(snapshot.checkedAt)} UTC
              </time></>
            )}
          </p>
          <form method="get">
            <button type="submit" className="min-h-11 rounded-md px-2 font-ui text-sm font-semibold text-grape-deep underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-grape-deep">
              Refresh status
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
      <header className="border-b border-line">
        <div className="mx-auto flex min-h-16 max-w-3xl items-center justify-between gap-4 px-5 sm:px-8">
          <Logo bold className="text-ink" markClassName="size-7" wordClassName="text-2xl" />
          <a
            href={site.url}
            className="inline-flex min-h-11 items-center rounded-md px-2 font-ui text-sm font-medium text-grape-deep underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-grape-deep"
          >
            Perpal website
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 pt-10 pb-16 sm:px-8 sm:pt-14">
        <h1 className="font-ui text-3xl font-semibold tracking-tight sm:text-4xl">Perpal Status</h1>
        <p className="mt-2 mb-7 text-sm text-muted sm:text-base">Live checks for Perpal on Solana mainnet.</p>

        <Suspense fallback={<StatusOverview snapshot={unknownStatus()} pending />}>
          <CurrentStatus />
        </Suspense>

        <footer className="mt-8 flex flex-wrap items-start justify-between gap-x-4 border-t border-line pt-4">
          <p className="max-w-md py-2 text-sm text-muted">
            Checks cover the services listed above. Wallet approval and transaction execution are outside these checks.
          </p>
          <a href={footer.email.href} className="inline-flex min-h-11 items-center rounded-md px-2 font-ui text-sm text-grape-deep underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-grape-deep">
            Contact support
          </a>
        </footer>
      </main>
    </div>
  );
}
