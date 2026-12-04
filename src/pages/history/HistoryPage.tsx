import React from "react";
import { HistoryHero } from "./components/HistoryHero";
import { HorizontalTimeline } from "./components/HorizontalTimeline";
import { ClosingStats } from "./components/ClosingStats";

export const HistoryPage: React.FC = () => {
  return (
    <>
      <HistoryHero />
      <HorizontalTimeline />
      <ClosingStats />
    </>
  );
};