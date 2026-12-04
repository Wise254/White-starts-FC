import { create } from "zustand";

type MatchState = {
  status: "upcoming" | "live" | "ft";
  homeScore: number;
  awayScore: number;
  minute: number;
  momentum: number; // -1 to 1 (drives PulseBar)
  setLiveMatch: (home: number, away: number, min: number, momentum: number) => void;
};

export const useMatchStore = create<MatchState>((set) => ({
  status: "upcoming",
  homeScore: 0,
  awayScore: 0,
  minute: 0,
  momentum: 0,
  setLiveMatch: (home, away, min, momentum) => 
    set({ homeScore: home, awayScore: away, minute: min, momentum, status: "live" }),
}));