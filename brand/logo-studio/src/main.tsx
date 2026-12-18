import { createRoot } from "react-dom/client";
import { App } from "./app/App";

const mount = document.getElementById("root");
if (mount) createRoot(mount).render(<App />);
