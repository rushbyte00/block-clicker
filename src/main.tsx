import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";
import logo from "./assets/logo.png";
import { installEffects } from "./utils/effects";

installEffects();

// Point the favicon / touch icon at the bundled logo. Doing it here (instead of
// a static <link href="..."> in index.html) keeps the logo inlined into the
// single-file build and gives every place one source of truth.
for (const rel of ["icon", "apple-touch-icon"]) {
  let link = document.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!link) {
    link = document.createElement("link");
    link.rel = rel;
    document.head.appendChild(link);
  }
  if (rel === "icon") link.type = "image/png";
  link.href = logo;
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
