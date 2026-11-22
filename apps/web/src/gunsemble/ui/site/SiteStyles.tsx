/**
 * Motion and the drawing-grid motif for the landing page. Kept here (not in
 * the shared token sheet) because only the site uses them.
 */
const CSS = `
@keyframes gs-rise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
@keyframes gs-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes gs-draw-x { from { transform: scaleX(0); } to { transform: scaleX(1); } }
@keyframes gs-draw-y { from { transform: scaleY(0); } to { transform: scaleY(1); } }
@keyframes gs-sweep { 0% { transform: translateX(-100%); } 100% { transform: translateX(100%); } }
@keyframes gs-pulse-dot { 0%, 100% { opacity: 1; } 50% { opacity: 0.35; } }

.gs-site .gs-rise { animation: gs-rise 0.7s cubic-bezier(0.2, 0.7, 0.2, 1) both; animation-delay: var(--d, 0ms); }
.gs-site .gs-fade { animation: gs-fade 0.9s ease-out both; animation-delay: var(--d, 0ms); }
.gs-site .gs-draw-x { transform-origin: left center; animation: gs-draw-x 0.9s cubic-bezier(0.6, 0, 0.2, 1) both; animation-delay: var(--d, 0ms); }
.gs-site .gs-draw-y { transform-origin: center top; animation: gs-draw-y 0.9s cubic-bezier(0.6, 0, 0.2, 1) both; animation-delay: var(--d, 0ms); }
.gs-site .gs-sweep { animation: gs-sweep 1.6s cubic-bezier(0.5, 0, 0.5, 1) infinite; }
.gs-site .gs-live { animation: gs-pulse-dot 1.1s ease-in-out infinite; }

/* technical drawing grid: 8 px minor, 40 px major */
.gs-site .gs-grid {
  background-color: var(--color-ink-900);
  background-image:
    linear-gradient(to right, color-mix(in oklab, var(--color-fog-100) 7%, transparent) 1px, transparent 1px),
    linear-gradient(to bottom, color-mix(in oklab, var(--color-fog-100) 7%, transparent) 1px, transparent 1px),
    linear-gradient(to right, color-mix(in oklab, var(--color-fog-100) 2.5%, transparent) 1px, transparent 1px),
    linear-gradient(to bottom, color-mix(in oklab, var(--color-fog-100) 2.5%, transparent) 1px, transparent 1px);
  background-size: 40px 40px, 40px 40px, 8px 8px, 8px 8px;
  background-position: -1px -1px;
}
.gs-site .gs-grid-fade {
  background:
    radial-gradient(ellipse 70% 60% at 50% 48%, color-mix(in oklab, var(--color-accent) 9%, transparent), transparent 70%),
    radial-gradient(ellipse 100% 100% at 50% 50%, transparent 45%, var(--color-ink-900) 100%);
}
.gs-site .gs-range { accent-color: var(--color-accent); }

@media (prefers-reduced-motion: reduce) {
  .gs-site .gs-rise, .gs-site .gs-fade, .gs-site .gs-draw-x, .gs-site .gs-draw-y,
  .gs-site .gs-sweep, .gs-site .gs-live { animation: none !important; }
  .gs-site *, .gs-site *::before, .gs-site *::after { transition-duration: 0s !important; scroll-behavior: auto !important; }
}
`;

export function SiteStyles() {
  return <style>{CSS}</style>;
}
