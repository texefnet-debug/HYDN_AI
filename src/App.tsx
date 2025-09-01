// HYDN_TAGS: ["app","hydn"]

import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import { ThemeProvider } from "@/components/theme-provider";
import React, { Suspense } from "react";
const Index = React.lazy(() => import("./pages/Index"));
const TrainingGymPage = React.lazy(() => import("./pages/TrainingGymPage"));
const GeneratorsPage = React.lazy(() => import("./pages/GeneratorsPage"));
const TasksAdmin = React.lazy(() => import("./pages/TasksAdmin"));
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

import AddPage from "./components/AddPage";
import ScaffoldedPages from "./components/ScaffoldedPages";
import ServerStatus from "./components/ServerStatus";
import GeneratedNotifications from "./components/GeneratedNotifications";
import pagesManifest from './pages_manifest.json';

const App = () => {
  const [pages, setPages] = React.useState<{ name: string; path: string }[]>(() => (
    Array.isArray(pagesManifest) ? pagesManifest.map((p: { name: string; path: string }) => ({ name: p.name, path: p.path })) : []
  ));

  return (
    <ThemeProvider defaultTheme="light">
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <div className="p-4 bg-black text-white flex gap-4 items-center justify-between sticky top-0 z-20">
              <div className="flex gap-4 items-center">
              <Link to="/">Dashboard</Link>
              <Link to="/gym">Training Gym</Link>
              <Link to="/generators">Generators</Link>
              <Link to="/tasks">Tasks</Link>
              {pages.map((p) => (
                <Link key={p.path} to={p.path}>
                  {p.name}
                </Link>
              ))}
              </div>
              <div className="flex items-center gap-4">
                <ServerStatus />
                <GeneratedNotifications />
              </div>
            </div>

            <Routes>
              <Route
                path="/"
                element={
                  <div className="p-4">
                    <Suspense fallback={<div className="p-8 text-center">Loading…</div>}>
                      <Index />
                    </Suspense>
                    {/* AddPage sits on the dashboard so new pages register immediately */}
                    <AddPage onAdd={(page) => setPages((s) => [...s, page])} />
                    {/* Dev-only helper to browse scaffolded pages */}
                    <ScaffoldedPages />
                  </div>
                }
              />
              <Route path="/gym" element={<Suspense fallback={<div className="p-8 text-center">Loading Gym…</div>}><TrainingGymPage /></Suspense>} />
              <Route path="/generators" element={<Suspense fallback={<div className="p-8 text-center">Loading Generators…</div>}><GeneratorsPage /></Suspense>} />
              {pages.map((p) => (
                <Route
                  key={p.path}
                  path={p.path}
                  element={
                    <div className="p-6 text-white">
                      <h2 className="text-2xl font-bold">{p.name}</h2>
                      <p>🚀 New page ready — customize here.</p>
                    </div>
                  }
                />
              ))}
              <Route path="/tasks" element={<Suspense fallback={<div className="p-8 text-center">Loading Tasks.</div>}><TasksAdmin /></Suspense>} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
};

export default App;
