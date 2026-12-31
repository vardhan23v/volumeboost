export const REPO = "https://github.com/vardhan23v/volumeboost";
export const RELEASES_URL = `${REPO}/releases`;
export const LATEST_URL = `${REPO}/releases/latest`;

export interface LatestRelease {
  tag: string;
  name: string;
  url: string;
  publishedAt: string;
  /** True only when the release body carries the workflow's notarized marker. */
  notarized: boolean;
  asset: { name: string; url: string; sizeMb: string } | null;
  sha256Asset: { name: string; url: string } | null;
}

/** Latest stable GitHub release, or null when none exists yet. Never invents an asset. */
export async function getLatestRelease(): Promise<LatestRelease | null> {
  try {
    const res = await fetch(`https://api.github.com/repos/vardhan23v/volumeboost/releases/latest`, {
      headers: { Accept: "application/vnd.github+json" },
      next: { revalidate: 300 },
    });
    if (!res.ok) return null;
    const r = await res.json();
    const assets: { name: string; browser_download_url: string; size: number }[] = r.assets ?? [];
    const asset =
      assets.find((a) => /universal.*\.zip$/i.test(a.name)) ??
      assets.find((a) => /\.(zip|dmg)$/i.test(a.name)) ??
      null;
    const sha = assets.find((a) => /^SHA256SUMS\.txt$/i.test(a.name)) ?? assets.find((a) => /sha256/i.test(a.name)) ?? null;
    return {
      tag: r.tag_name,
      name: r.name || r.tag_name,
      url: r.html_url,
      publishedAt: r.published_at,
      notarized: /Developer-ID signed and notarized/.test(r.body ?? ""),
      asset: asset
        ? { name: asset.name, url: asset.browser_download_url, sizeMb: (asset.size / 1e6).toFixed(1) }
        : null,
      sha256Asset: sha ? { name: sha.name, url: sha.browser_download_url } : null,
    };
  } catch {
    return null;
  }
}
