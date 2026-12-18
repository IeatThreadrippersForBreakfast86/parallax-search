export function openSearchTab(url: string): boolean {
  try {
    const tab = window.open(url, '_blank');
    if (!tab) return false;
    try {
      tab.opener = null;
    } catch {
      // Some browsers drop the opener reference before we can touch it.
    }
    return true;
  } catch {
    return false;
  }
}
