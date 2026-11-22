"use client";

import dynamic from "next/dynamic";

// WebGL and the saved build both live in the browser, so the configurator
// renders client-side only.
const App = dynamic(() => import("@/configurator/App"), {
  ssr: false,
  loading: () => (
    <div
      style={{
        position: "fixed",
        inset: 0,
        display: "grid",
        placeItems: "center",
        background: "#0a0b0d",
        color: "#8b8f96",
        font: "500 13px/1 system-ui, sans-serif",
        letterSpacing: "0.08em",
        textTransform: "uppercase",
      }}
    >
      Loading the bench…
    </div>
  ),
});

export default function ConfiguratorClient() {
  return <App />;
}
