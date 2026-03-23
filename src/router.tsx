import {
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
} from "@tanstack/react-router";
import { Box } from "@/components/ui/layout/Box";
import { SitesView } from "./views/SitesView";

const rootRoute = createRootRoute({
  component: () => (
    <Box className="min-h-screen font-body text-stone-800">
      <Outlet />
    </Box>
  ),
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: SitesView,
});

const sitesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/sites",
  component: SitesView,
});

const routeTree = rootRoute.addChildren([indexRoute, sitesRoute]);

export const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
