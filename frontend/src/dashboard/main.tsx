import { createRoot } from "react-dom/client";
import "../styles/global.css";
import "../styles/dashboard.css";
import { DashboardApp } from "./DashboardApp";

const container = document.getElementById("root");
if (container === null) {
  throw new Error("No se encontró el contenedor del dashboard.");
}

createRoot(container).render(<DashboardApp />);
