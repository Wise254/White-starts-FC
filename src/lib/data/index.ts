// src/lib/data/index.ts
import { supabase } from "../supabase";
import type {
  Player,
  Match,
  NewsArticle,
  HistoryEvent,
  TableRow,
} from "./types";

type PlayerRow = Omit<Player, "image"> & { image_url: string | null };
type NewsRow = Omit<NewsArticle, "image"> & { image_url: string | null };

const asPlayer = (row: PlayerRow): Player => ({
  id: row.id,
  name: row.name,
  number: row.number,
  position: row.position,
  nationality: row.nationality,
  age: row.age,
  height: row.height,
  image: row.image_url ?? "/images/players/_placeholder.jpg",
  bio: row.bio,
  stats: row.stats,
});

const asNews = (row: NewsRow): NewsArticle => ({
  id: row.id,
  title: row.title,
  excerpt: row.excerpt,
  content: row.content,
  category: row.category,
  author: row.author,
  date: row.date,
  image: row.image_url ?? "/images/news/_placeholder.jpg",
});

export const getPlayers = async (): Promise<Player[]> => {
  const { data, error } = await supabase.from("players").select("*").order("number", { ascending: true });
  if (error) throw new Error(`getPlayers: ${error.message}`);
  return (data as PlayerRow[]).map(asPlayer);
};

export const getPlayer = async (id: string): Promise<Player | undefined> => {
  const { data, error } = await supabase.from("players").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(`getPlayer(${id}): ${error.message}`);
  return data ? asPlayer(data as PlayerRow) : undefined;
};

export const getMatches = async (): Promise<Match[]> => {
  const { data, error } = await supabase.from("matches").select("*").order("date", { ascending: true });
  if (error) throw new Error(`getMatches: ${error.message}`);
  return data as Match[];
};

export const getLatestMatch = async (): Promise<Match | undefined> => {
  const { data, error } = await supabase
    .from("matches").select("*").eq("status", "ft")
    .order("date", { ascending: false }).limit(1).maybeSingle();
  if (error) throw new Error(`getLatestMatch: ${error.message}`);
  return (data as Match) ?? undefined;
};

export const getNextMatch = async (): Promise<Match | undefined> => {
  const { data, error } = await supabase
    .from("matches").select("*").eq("status", "upcoming")
    .order("date", { ascending: true }).limit(1).maybeSingle();
  if (error) throw new Error(`getNextMatch: ${error.message}`);
  return (data as Match) ?? undefined;
};

export const getNews = async (): Promise<NewsArticle[]> => {
  const { data, error } = await supabase.from("news").select("*").order("date", { ascending: false });
  if (error) throw new Error(`getNews: ${error.message}`);
  return (data as NewsRow[]).map(asNews);
};

export const getArticle = async (id: string): Promise<NewsArticle | undefined> => {
  const { data, error } = await supabase.from("news").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(`getArticle(${id}): ${error.message}`);
  return data ? asNews(data as NewsRow) : undefined;
};

export type Transfer = {
  id: string;
  player_name: string;
  direction: "in" | "out";
  from_club: string | null;
  to_club: string | null;
  fee: string | null;
  date: string;
};

export const getTransfers = async (): Promise<Transfer[]> => {
  const { data, error } = await supabase.from("transfers").select("*").order("date", { ascending: false });
  if (error) throw new Error(`getTransfers: ${error.message}`);
  return data as Transfer[];
};

export type Lineup = {
  id: string;
  match_id: string;
  team: "home" | "away";
  formation: "4-3-3" | "4-4-2";
  players: { id: string; name: string; number: number; x: number; y: number }[];
};

export const getLineupsForMatch = async (matchId: string): Promise<Lineup[]> => {
  const { data, error } = await supabase.from("lineups").select("*").eq("match_id", matchId);
  if (error) throw new Error(`getLineupsForMatch(${matchId}): ${error.message}`);
  return data as Lineup[];
};


// ============================================================
// MANAGEMENT
// ============================================================

export type ManagementMember = {
  id: string;
  name: string;
  role: string;
  department: string;
  department_order: number;
  display_order: number;
  nationality: string | null;
  age: number | null;
  joined_year: number | null;
  image: string;
  bio: string;
};

type ManagementRow = Omit<ManagementMember, "image"> & { image_url: string | null };

const asManagement = (row: ManagementRow): ManagementMember => ({
  id: row.id,
  name: row.name,
  role: row.role,
  department: row.department,
  department_order: row.department_order,
  display_order: row.display_order,
  nationality: row.nationality,
  age: row.age,
  joined_year: row.joined_year,
  image: row.image_url ?? "/images/management/_placeholder.jpg",
  bio: row.bio,
});

export const getManagement = async (): Promise<ManagementMember[]> => {
  const { data, error } = await supabase
    .from("management")
    .select("*")
    .order("department_order", { ascending: true })
    .order("display_order", { ascending: true });
  if (error) throw new Error(`getManagement: ${error.message}`);
  return (data as ManagementRow[]).map(asManagement);
};

export const getManagementMember = async (id: string): Promise<ManagementMember | undefined> => {
  const { data, error } = await supabase
    .from("management")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`getManagementMember(${id}): ${error.message}`);
  return data ? asManagement(data as ManagementRow) : undefined;
};

export const getHistory = async (): Promise<HistoryEvent[]> => {
  const { data, error } = await supabase.from("history").select("*").order("year", { ascending: true });
  if (error) throw new Error(`getHistory: ${error.message}`);
  return data as HistoryEvent[];
};

export const getTable = async (): Promise<TableRow[]> => {
  const { data, error } = await supabase.from("table").select("*").order("position", { ascending: true });
  if (error) throw new Error(`getTable: ${error.message}`);
  return data as TableRow[];
};