/**
 * Open the co-witness view, on optic opticId when given. The view's code
 * (iron sight data, drawing) loads on first use, so the buttons that open it
 * cost the page almost nothing.
 */
export function openCowitness(opticId?: string): void {
  void import("./open")
    .then((m) => m.openCowitnessNow(opticId))
    .catch(() => {
      // offline or the chunk failed: the button simply does nothing
    });
}
