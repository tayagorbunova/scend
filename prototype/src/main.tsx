import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { AppRoutes } from "./app/app-routes";
import "@/styles/fonts";
import "@/styles/globals.css";

const root = document.getElementById("root");

if (!root) {
  throw new Error("index.html needs a #root element");
}

createRoot(root).render(
  <StrictMode>
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  </StrictMode>,
);
