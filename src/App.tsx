import { useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { RootLayout } from "./app/layouts/RootLayout";
import { NewsTicker } from "./pages/home/sections/NewsTicker";
import { MatchdayHub } from "./pages/home/sections/MatchdayHub";
import { NewsGrid } from "./pages/home/sections/NewsGrid";
import { FixtureStrip } from "./pages/home/sections/FixtureStrip";
import { PlayerSpotlight } from "./pages/home/sections/PlayerSpotlight";
import { SquadPage } from "./pages/squad/SquadPage";
import { MatchCenterPage } from "./pages/match/MatchCenterPage";
import { NewsPage } from "./pages/news/NewsPage";
import { NewsDetailPage } from "./pages/news/NewsDetailPage";
import { HistoryPage } from "./pages/history/HistoryPage";
import { useThemeStore } from "./lib/store/themeStore";
import { RequireAdmin } from "./pages/admin/RequireAdmin";
import { AdminLogin } from "./pages/admin/AdminLogin";
import { AdminDashboard } from "./pages/admin/AdminDashboard";
import { AdminMatches } from "./pages/admin/AdminMatches";
import { AdminPlayers } from "./pages/admin/AdminPlayers";
import { AdminNews } from "./pages/admin/AdminNews";
import { AdminTransfers } from "./pages/admin/AdminTransfers";
import { AdminLineups } from "./pages/admin/AdminLineups";
import { ManagementPage } from "./pages/management/ManagementPage";
import { AdminManagement } from "./pages/admin/AdminManagement";

const Placeholder = ({ name }: { name: string }) => (
  <div style={{ padding: "4rem", textAlign: "center", minHeight: "60vh", background: "var(--bg-light)" }}>
    <h1 style={{ fontSize: "3rem", color: "var(--royal-blue)" }}>{name} Page</h1>
    <p style={{ color: "var(--text-muted)" }}>Coming in the next steps...</p>
  </div>
);

function App() {
  const resolved = useThemeStore((s) => s.resolved);
  const init = useThemeStore((s) => s.init);

  // Subscribe to OS preference changes (only while mode === "system")
  useEffect(() => init(), [init]);

  // Paint the resolved theme onto <html> and sync <meta name="theme-color">
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = resolved;

    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (meta) {
      meta.content = resolved === "dark" ? "#050B14" : "#F4F7FB";
    }
  }, [resolved]);

  return (
    <BrowserRouter>
      <RootLayout>
        <Routes>
          <Route path="/" element={
            <>
              <NewsTicker />
              <MatchdayHub />
              <NewsGrid />
              <FixtureStrip />
              <PlayerSpotlight />
            </>
          } />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/matches" element={<MatchCenterPage />} />
          <Route path="/squad" element={<SquadPage />} />
          <Route path="/news" element={<NewsPage />} />
          <Route path="/news/:id" element={<NewsDetailPage />} />
          <Route path="/history" element={<Placeholder name="History" />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<RequireAdmin><AdminDashboard /></RequireAdmin>} />
          <Route path="/admin/matches" element={<RequireAdmin><AdminMatches /></RequireAdmin>} />
          <Route path="/admin/players" element={<RequireAdmin><AdminPlayers /></RequireAdmin>} />
          <Route path="/admin/news" element={<RequireAdmin><AdminNews /></RequireAdmin>} />
          <Route path="/admin/transfers" element={<RequireAdmin><AdminTransfers /></RequireAdmin>} />
          <Route path="/admin/lineups" element={<RequireAdmin><AdminLineups /></RequireAdmin>} />
          <Route path="/management" element={<ManagementPage />} />
<Route path="/admin/management" element={<RequireAdmin><AdminManagement /></RequireAdmin>} />
        </Routes>
      </RootLayout>
    </BrowserRouter>
  );
}

export default App;