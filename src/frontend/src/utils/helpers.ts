// GPS helpers
export const OFFICE_LAT = 28.5897;
export const OFFICE_LON = 77.1687;
export const ALLOWED_RADIUS_M = 500;

export function getDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export async function checkOfficeLocation(): Promise<{
  allowed: boolean;
  error?: string;
}> {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve({
        allowed: false,
        error: "Geolocation is not supported by your browser.",
      });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const dist = getDistance(
          pos.coords.latitude,
          pos.coords.longitude,
          OFFICE_LAT,
          OFFICE_LON,
        );
        const effectiveDist = Math.max(0, dist - pos.coords.accuracy);
        if (effectiveDist <= ALLOWED_RADIUS_M) {
          resolve({ allowed: true });
        } else {
          resolve({
            allowed: false,
            error: "Punch not allowed. You are outside office location.",
          });
        }
      },
      () => {
        resolve({
          allowed: false,
          error: "Location access denied. Please enable GPS to punch.",
        });
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 },
    );
  });
}

// Time conversion: nanoseconds bigint → readable string
export function nsToTimeString(ns: bigint | undefined): string {
  if (!ns) return "--";
  const ms = Number(ns) / 1_000_000;
  return new Date(ms).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

export function nsToDateString(ns: bigint | undefined): string {
  if (!ns) return "--";
  const ms = Number(ns) / 1_000_000;
  return new Date(ms).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function nsToWorkingHours(ns: bigint | undefined): string {
  if (!ns || ns === BigInt(0)) return "0 hrs 0 mins";
  const totalSeconds = Number(ns) / 1e9;
  const hours = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  return `${hours} hrs ${mins} mins`;
}

export function dateToNs(date: Date): bigint {
  return BigInt(date.getTime()) * BigInt(1_000_000);
}

// CSV export
export function exportToCSV(
  headers: string[],
  rows: string[][],
  filename: string,
) {
  const csvContent = [headers, ...rows]
    .map((row) => row.map((cell) => `"${cell}"`).join(","))
    .join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function departmentLabel(dep: string): string {
  const map: Record<string, string> = {
    hr: "HR",
    it: "IT",
    production: "Production",
    customerSupport: "Customer Support",
    designing: "Designing",
    marketing: "Marketing",
    trading: "Trading",
    accounts: "Accounts",
    operations: "Operations",
    socialMedia: "Social Media",
    pantry: "Pantry",
    ecommerce: "E-commerce",
    // fallthrough for display values already formatted
    HR: "HR",
    IT: "IT",
    Production: "Production",
    "Customer Support": "Customer Support",
    Designing: "Designing",
    Marketing: "Marketing",
    Trading: "Trading",
    Accounts: "Accounts",
    Operations: "Operations",
    "Social Media": "Social Media",
    Pantry: "Pantry",
    "E-commerce": "E-commerce",
  };
  return map[dep] ?? dep;
}
