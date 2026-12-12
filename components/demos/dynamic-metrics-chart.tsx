"use client";

import { Inter } from "next/font/google";
import { DynamicMetricsChart, type DynamicMetricsChartProps, type MetricsFrame } from "@/components/ui/dynamic-metrics-chart";
import { useTuned } from "./tuned";

const inter = Inter({ subsets: ["latin"], weight: ["400", "500"] });

const empty = (label: string, labels: string[]): MetricsFrame => ({ label, sales: 0, units: 0, salesChange: 0, unitsChange: 0, points: [], labels });

const EMPTY_FRAMES = [
  empty("Today", ["00:00", "06:00", "12:00", "18:00", "24:00"]),
  empty("7D", ["02 Oct", "03 Oct", "04 Oct", "05 Oct", "06 Oct", "07 Oct", "08 Oct"]),
  empty("30D", ["02 Oct", "06 Oct", "10 Oct", "14 Oct", "18 Oct", "22 Oct", "26 Oct", "30 Oct"]),
];

export default function Demo() {
  const { emptyState, ...tuned } = useTuned<DynamicMetricsChartProps & { emptyState: boolean }>();
  return (
    <div className={`${inter.className} flex w-full justify-center`}>
      <DynamicMetricsChart key={String(emptyState)} {...tuned} {...(emptyState && { frames: EMPTY_FRAMES, onRefresh: () => {} })} />
    </div>
  );
}
