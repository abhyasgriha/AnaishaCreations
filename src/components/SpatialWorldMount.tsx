"use client";

import dynamic from "next/dynamic";

const SpatialSilkWorld = dynamic(
  () => import("@/components/SpatialSilkWorld").then((m) => m.SpatialSilkWorld),
  { ssr: false }
);

export function SpatialWorldMount() {
  return <SpatialSilkWorld />;
}
