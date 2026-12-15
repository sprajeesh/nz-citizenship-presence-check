/** Offer `text` as a file download. Returns false if the browser could not start it. */
export function downloadText(filename: string, text: string, type = 'application/json'): boolean {
  let url: string | null = null;
  try {
    url = URL.createObjectURL(new Blob([text], { type }));
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.rel = 'noopener';
    document.body.append(a);
    a.click();
    a.remove();
    return true;
  } catch {
    return false;
  } finally {
    const u = url;
    if (u) setTimeout(() => URL.revokeObjectURL(u), 10_000);
  }
}
