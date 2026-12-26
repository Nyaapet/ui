import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "@nyaapet/ui/styles.css";
import "./site.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
