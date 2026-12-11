import { unstable_cache } from "next/cache";

const gateway = "https://perpal-gateway-mainnet.perpal-app.workers.dev";
const phoenix = "https://perp-api.phoenix.trade";
const timeoutMs = 6_000;
export const maxStatusAgeMs = 3 * 60_000;

export type ServiceState = "operational" | "degraded" | "unavailable" | "unknown";

type Probe = {
  label: string;
  detail: string;
  url: string;
  request?: RequestInit;
  read: (data: Record<string, unknown>) => ServiceState;
};

function hasItems(value: unknown): boolean {
  return Array.isArray(value) && value.length > 0;
}

const probes: readonly Probe[] = [
  {
    label: "Perpal Gateway",
    detail: "Mainnet API and required services",
    url: `${gateway}/health`,
    read(data) {
      if (data.cluster !== "mainnet") return "unknown";
      if (data.status === "ok") return "operational";
      return data.status === "degraded" ? "degraded" : "unknown";
    },
  },
  {
    label: "Solana RPC",
    detail: "Mainnet slot read through Perpal",
    url: `${gateway}/v1/rpc/public`,
    request: {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "getSlot",
        params: [{ commitment: "confirmed" }],
      }),
    },
    read(data) {
      if (data.error) return "degraded";
      return data.jsonrpc === "2.0" && data.id === 1 &&
        typeof data.result === "number" && Number.isSafeInteger(data.result) && data.result > 0
        ? "operational"
        : "unknown";
    },
  },
  {
    label: "Phoenix Markets",
    detail: "Public market statistics",
    url: `${phoenix}/v1/markets/stats/latest`,
    read: (data) => hasItems(data.markets) ? "operational" : "unknown",
  },
  {
    label: "CoinGecko Market Data",
    detail: "Historical prices through Perpal",
    url: `${gateway}/v1/goal-history?coin=bitcoin`,
    read: (data) => data.source === "CoinGecko" && hasItems(data.series)
      ? "operational"
      : "unknown",
  },
];

export type StatusSnapshot = {
  checkedAt: number | null;
  services: {
    label: string;
    detail: string;
    state: ServiceState;
  }[];
};

export function unknownStatus(): StatusSnapshot {
  return {
    checkedAt: null,
    services: probes.map(({ label, detail }) => ({ label, detail, state: "unknown" })),
  };
}

export function overallState(services: StatusSnapshot["services"]): ServiceState {
  if (services.every(({ state }) => state === "operational")) return "operational";
  if (services.every(({ state }) => state === "unknown")) return "unknown";
  if (services.every(({ state }) => state === "unavailable")) return "unavailable";
  return "degraded";
}

async function checkProbe(probe: Probe): Promise<ServiceState> {
  try {
    const response = await fetch(probe.url, {
      ...probe.request,
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (response.status >= 500) return "unavailable";
    if (!response.ok) return "unknown";
    const data: unknown = await response.json();
    if (data === null || typeof data !== "object" || Array.isArray(data)) return "unknown";
    return probe.read(data as Record<string, unknown>);
  } catch {
    return "unknown";
  }
}

const readStatus = unstable_cache(async (): Promise<StatusSnapshot> => {
  const services = await Promise.all(probes.map(async (probe) => ({
    label: probe.label,
    detail: probe.detail,
    state: await checkProbe(probe),
  })));

  return { checkedAt: Date.now(), services };
}, ["perpal-mainnet-status-v1"], { revalidate: 60 });

export async function readCurrentStatus(): Promise<StatusSnapshot> {
  try {
    const snapshot = await readStatus();
    return snapshot.checkedAt !== null && Date.now() - snapshot.checkedAt <= maxStatusAgeMs
      ? snapshot
      : unknownStatus();
  } catch {
    return unknownStatus();
  }
}
