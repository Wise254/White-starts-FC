// src/lib/data/types.ts

export type Position = "GK" | "DEF" | "MID" | "FWD";

export interface Player {
  id: string;
  name: string;
  number: number;
  position: Position;
  nationality: string;
  age: number;
  height: string;
  image: string; // URL to player photo
  bio: string;
  stats: {
    appearances: number;
    goals: number;
    assists: number;
    cleanSheets?: number; // Only for GK/DEF
  };
}

export type MatchStatus = "upcoming" | "live" | "ft";

export interface Match {
  id: string;
  status: MatchStatus;
  competition: string;
  date: string; // ISO string
  venue: string;
  homeTeam: string;
  awayTeam: string;
  homeScore: number | null;
  awayScore: number | null;
  scorers?: string[];
}

export interface NewsArticle {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  category: "Match Report" | "Transfer" | "Club" | "Academy";
  author: string;
  date: string;
  image: string;
}

export interface HistoryEvent {
  year: number;
  title: string;
  description: string;
  type: "trophy" | "stadium" | "record" | "milestone";
}

export interface TableRow {
  position: number;
  team: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  gf: number; // Goals for
  ga: number; // Goals against
  gd: number; // Goal difference
  points: number;
  form: ("W" | "D" | "L")[];
}