import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Route, Switch, useLocation, useSearch } from "wouter";
import { Suspense, lazy, useEffect } from "react";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { CareerProvider } from "./lib/career-store";
import Home from "./pages/Home";
const Discover = lazy(() => import("./pages/Discover"));
const Explore = lazy(() => import("./pages/Explore"));
const Workspace = lazy(() => import("./pages/Workspace"));
const NotFound = lazy(() => import("./pages/NotFound"));

function ScrollOnNavigation() {
  const [path] = useLocation();
  const search = useSearch();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [path, search]);
  return null;
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <CareerProvider>
            <ScrollOnNavigation />
            <Toaster position="bottom-right" />
            <Suspense
              fallback={
                <div className="page-loading">
                  <span className="loading-orbit" />
                  <p>A little clarity is on its way.</p>
                </div>
              }
            >
              <Switch>
                <Route path="/" component={Home} />
                <Route path="/discover" component={Discover} />
                <Route path="/explore" component={Explore} />
                <Route path="/workspace" component={Workspace} />
                <Route path="/404" component={NotFound} />
                <Route component={NotFound} />
              </Switch>
            </Suspense>
          </CareerProvider>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
export default App;
