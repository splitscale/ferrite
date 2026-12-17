import type { EdgeNode, EdgeStatus } from "@/lib/types/uptime-monitor";

interface NetworkSummary {
  readonly status: EdgeStatus;
  readonly operational: number;
  readonly averageUptime: number;
}

function getWorstStatus(nodes: readonly EdgeNode[]): EdgeStatus {
  if (nodes.some(({ status }) => status === "down")) return "down";
  return nodes.some(({ status }) => status === "degraded") ? "degraded" : "operational";
}

export function getNetworkSummary(nodes: readonly EdgeNode[]): NetworkSummary {
  const totalUptime = nodes.reduce((total, { uptime }) => total + uptime, 0);
  return {
    status: getWorstStatus(nodes),
    operational: nodes.filter(({ status }) => status === "operational").length,
    averageUptime: totalUptime / Math.max(1, nodes.length),
  };
}

export function formatLatency({ status, latency }: EdgeNode): string {
  return status === "down" ? "No reply" : `${latency} ms`;
}

export function formatUptime(uptime: number): string {
  return `${uptime.toFixed(2)}%`;
}
