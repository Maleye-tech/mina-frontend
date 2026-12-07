const STUDENT_CONTENT_PREFIXES = ["/app/student/cours"];

const SENSITIVE_AREAS = [
  "/app/student",
  "/app/ambassador",
  "/app/partner",
  "/app/admin",
  "/app/professional",
  "/pro",
  "/espace",
];

const SENSITIVE_AUTH_PREFIXES = [
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
  "/two-factor",
];

function matches(pathname: string, base: string): boolean {
  return pathname === base || pathname.startsWith(`${base}/`);
}

function normalize(pathname: string): string {
  return pathname.length > 1 && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
}

export function isSensitivePath(pathname: string): boolean {
  const path = normalize(pathname);
  if (STUDENT_CONTENT_PREFIXES.some((prefix) => matches(path, prefix))) return false;
  if (SENSITIVE_AREAS.some((base) => matches(path, base))) return true;
  return SENSITIVE_AUTH_PREFIXES.some((base) => matches(path, base));
}
