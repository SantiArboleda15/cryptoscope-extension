import React from "react";
import { createRoot } from "react-dom/client";
import "../styles/global.css";
import "../styles/academy.css";
import { AcademyView } from "../dashboard/academy";

const root = document.getElementById("root");
if (root === null) throw new Error("No se encontró el contenedor de la Academia.");

createRoot(root).render(<AcademyView />);
