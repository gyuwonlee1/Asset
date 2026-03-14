import { createBrowserRouter } from "react-router";
import { RootLayout } from "./components/RootLayout";
import { Dashboard } from "./components/Dashboard";
import { AssetList } from "./components/AssetList";
import { AssetDetail } from "./components/AssetDetail";
import { TicketList } from "./components/TicketList";
import { TicketDetail } from "./components/TicketDetail";
import { Users } from "./components/Users";
import { Settings } from "./components/Settings";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: RootLayout,
    children: [
      { index: true, Component: Dashboard },
      { path: "assets", Component: AssetList },
      { path: "assets/:id", Component: AssetDetail },
      { path: "tickets", Component: TicketList },
      { path: "tickets/:id", Component: TicketDetail },
      { path: "users", Component: Users },
      { path: "settings", Component: Settings },
    ],
  },
]);
