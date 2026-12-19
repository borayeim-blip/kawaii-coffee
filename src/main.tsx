import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import KawaiiCoffee from "./KawaiiCoffee";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <KawaiiCoffee />
  </StrictMode>
);
