import type { RiveFile } from "@rive-app/canvas";

export type RiveRuntime = typeof import("@rive-app/canvas");

let runtime: Promise<RiveRuntime> | null = null;
const files = new Map<string, Promise<RiveFile>>();

/** The Rive runtime, imported the first time a page needs it so it stays out of every page's bundle. */
export function loadRiveRuntime(): Promise<RiveRuntime> {
  runtime ??= import("@rive-app/canvas");
  return runtime;
}

/**
 * A `.riv` file, fetched and parsed once per page load and shared by every canvas that shows it.
 */
export function loadRiveFile(src: string): Promise<RiveFile> {
  let file = files.get(src);
  if (!file) {
    file = loadRiveRuntime().then(async ({ RiveFile }) => {
      const riveFile = new RiveFile({ src });
      await riveFile.init();
      // A RiveFile is freed when its last user lets go. This reference belongs to the cache, so the
      // file outlives the canvases that come and go (a filtered list, a route change and back).
      riveFile.getInstance();
      return riveFile;
    });
    // A failed download isn't kept, so the next canvas that needs the file tries again.
    file.catch(() => files.delete(src));
    files.set(src, file);
  }
  return file;
}
