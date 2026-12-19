/**
 * Single source for NexQL Desktop download links. The URLs use GitHub's
 * "latest" redirect so no version number is hard-coded anywhere.
 */
export const DESKTOP_RELEASES_URL = "https://github.com/NexQL-OSS/desktop/releases";
export const DESKTOP_DOWNLOAD_BASE =
  "https://github.com/NexQL-OSS/desktop/releases/latest/download/";

export type DesktopOsId = "macos" | "linux" | "windows";
export type DesktopArch = "x86_64" | "arm64";
export type DesktopKind = "Installer" | "Portable" | "Package";

export interface DesktopAsset {
  os: DesktopOsId;
  arch: DesktopArch;
  archLabel: string;
  kind: DesktopKind;
  label: string;
  file: string;
  href: string;
  primary: boolean;
}

export interface DesktopOsInfo {
  id: DesktopOsId;
  name: string;
  defaultArch: DesktopArch;
  arches: { id: DesktopArch; label: string }[];
  assets: DesktopAsset[];
}

const asset = (
  os: DesktopOsId,
  arch: DesktopArch,
  archLabel: string,
  kind: DesktopKind,
  label: string,
  file: string,
  primary = false,
): DesktopAsset => ({
  os,
  arch,
  archLabel,
  kind,
  label,
  file,
  href: DESKTOP_DOWNLOAD_BASE + file,
  primary,
});

export const DESKTOP_DOWNLOADS: Record<DesktopOsId, DesktopOsInfo> = {
  macos: {
    id: "macos",
    name: "macOS",
    defaultArch: "arm64",
    arches: [
      { id: "arm64", label: "Apple silicon" },
      { id: "x86_64", label: "Intel" },
    ],
    assets: [
      asset("macos", "arm64", "Apple silicon", "Installer", "Disk image", "nexql-desktop-macos-arm64.dmg", true),
      asset("macos", "arm64", "Apple silicon", "Portable", "Archive", "nexql-desktop-macos-arm64.tar.gz"),
      asset("macos", "x86_64", "Intel", "Installer", "Disk image", "nexql-desktop-macos-x86_64.dmg", true),
      asset("macos", "x86_64", "Intel", "Portable", "Archive", "nexql-desktop-macos-x86_64.tar.gz"),
    ],
  },
  linux: {
    id: "linux",
    name: "Linux",
    defaultArch: "x86_64",
    arches: [
      { id: "x86_64", label: "x86_64" },
      { id: "arm64", label: "ARM64" },
    ],
    assets: [
      asset("linux", "x86_64", "x86_64", "Portable", "AppImage", "nexql-desktop-linux-x86_64.AppImage", true),
      asset("linux", "x86_64", "x86_64", "Portable", "Archive", "nexql-desktop-linux-x86_64.tar.gz"),
      asset("linux", "x86_64", "x86_64", "Package", "Debian package", "nexql-desktop-linux-amd64.deb"),
      asset("linux", "arm64", "ARM64", "Portable", "AppImage", "nexql-desktop-linux-aarch64.AppImage", true),
      asset("linux", "arm64", "ARM64", "Portable", "Archive", "nexql-desktop-linux-aarch64.tar.gz"),
      asset("linux", "arm64", "ARM64", "Package", "Debian package", "nexql-desktop-linux-arm64.deb"),
    ],
  },
  windows: {
    id: "windows",
    name: "Windows",
    defaultArch: "x86_64",
    arches: [
      { id: "x86_64", label: "x64" },
      { id: "arm64", label: "ARM64" },
    ],
    assets: [
      asset("windows", "x86_64", "x64", "Installer", "MSI installer", "nexql-desktop-windows-x86_64.msi", true),
      asset("windows", "x86_64", "x64", "Portable", "Zip archive", "nexql-desktop-windows-x86_64.zip"),
      asset("windows", "arm64", "ARM64", "Installer", "MSI installer", "nexql-desktop-windows-arm64.msi", true),
      asset("windows", "arm64", "ARM64", "Portable", "Zip archive", "nexql-desktop-windows-arm64.zip"),
    ],
  },
};

/** Tab order used by the download page. */
export const DESKTOP_OS_ORDER: DesktopOsId[] = ["macos", "linux", "windows"];

export const DESKTOP_CHECKSUMS_FILE = "SHA256SUMS.txt";
export const DESKTOP_CHECKSUMS_HREF = DESKTOP_DOWNLOAD_BASE + DESKTOP_CHECKSUMS_FILE;

/** Recommended file for an OS and CPU architecture. */
export function desktopPrimaryAsset(os: DesktopOsId, arch: DesktopArch): DesktopAsset {
  const info = DESKTOP_DOWNLOADS[os];
  return (
    info.assets.find((a) => a.primary && a.arch === arch) ||
    info.assets.find((a) => a.primary) ||
    info.assets[0]
  );
}

/** Every other file for an OS (all architectures) except the selected primary. */
export function desktopOtherAssets(os: DesktopOsId, arch: DesktopArch): DesktopAsset[] {
  return DESKTOP_DOWNLOADS[os].assets.filter((a) => !(a.primary && a.arch === arch));
}

/** OS from the user agent, or the browser's default when it is not obvious. */
export function guessDesktopOs(): DesktopOsId;
export function guessDesktopOs(ua: string): DesktopOsId;
export function guessDesktopOs(ua: string = ""): DesktopOsId {
  const u = ua.toLowerCase();
  if (u.includes("windows")) return "windows";
  if (u.includes("mac")) return "macos";
  if (u.includes("linux")) return "linux";
  return "macos";
}

/**
 * Architecture from the user agent when it states one (Linux/Windows ARM),
 * otherwise the OS default. macOS user agents do not reveal the CPU, so they
 * keep the Apple silicon default.
 */
export function guessDesktopArch(os: DesktopOsId, ua: string = ""): DesktopArch {
  const u = ua.toLowerCase();
  if (os !== "macos" && /\b(arm64|aarch64|armv8)\b/.test(u)) return "arm64";
  return DESKTOP_DOWNLOADS[os].defaultArch;
}
