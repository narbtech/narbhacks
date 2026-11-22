/**
 * Hand a generated file to the person.
 *
 * On an ordinary web page that is a download. Inside a hosted private page
 * the frame blocks downloads the page starts itself, and files go through the
 * host's own save prompt instead (the person can decline it).
 */

interface HostDownloads {
  save(request: { filename: string; data: Blob }): Promise<{ status: string }>;
}
interface HostWindow {
  claude?: { use(name: string): Promise<unknown> };
}

export type SaveOutcome = "saved" | "declined" | "busy" | "unavailable";

export async function saveFile(
  filename: string,
  data: Blob
): Promise<SaveOutcome> {
  const host = (window as unknown as HostWindow).claude;
  if (host) {
    const downloads = (await host
      .use("downloads")
      .catch(() => null)) as HostDownloads | null;
    if (!downloads) return "unavailable";
    try {
      await downloads.save({ filename, data });
      return "saved";
    } catch (error) {
      const code = (error as { code?: string } | null)?.code;
      if (code === "declined") return "declined";
      if (code === "rate_limited") return "busy";
      return "unavailable";
    }
  }
  const url = URL.createObjectURL(data);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
  return "saved";
}

/** A `data:` URL as a Blob, without a network request. */
export function dataUrlToBlob(dataUrl: string): Blob {
  const [head, body = ""] = dataUrl.split(",");
  const type = /data:([^;]+)/.exec(head)?.[1] ?? "application/octet-stream";
  const bytes = /;base64/.test(head)
    ? Uint8Array.from(atob(body), (c) => c.charCodeAt(0))
    : new TextEncoder().encode(decodeURIComponent(body));
  return new Blob([bytes], { type });
}
