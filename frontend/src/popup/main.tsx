import { createRoot } from "react-dom/client";
import "../styles/global.css";
import { PopupApp } from "./PopupApp";

const container = document.getElementById("root");
if (container === null) {
  throw new Error("No se encontró el contenedor del popup.");
}

createRoot(container).render(<PopupApp />);
