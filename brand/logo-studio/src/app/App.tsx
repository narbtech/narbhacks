import { CONCEPTS, DEFAULT_PARAMS } from "../logos";
import { LogoSvg } from "../logos/LogoSvg";

/** Placeholder. The studio application replaces this file. */
export function App() {
  return (
    <main className="studio">
      {CONCEPTS.map((c) => (
        <LogoSvg key={c.id} concept={c} params={{ ...DEFAULT_PARAMS, uid: c.id }} />
      ))}
    </main>
  );
}
