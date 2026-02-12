import { hydrateRoot } from "react-dom/client";
import { createElement as h } from "react";
import App from "../components/App.js";

const rootElement = document.getElementById("root");

if (!rootElement) {
  console.error("Error: Root element not found");
} else {
  try {
    hydrateRoot(rootElement, h(App));
  } catch (error) {
    console.error("Error hydrating React app:", error);
  }
}
