export type SpaceKey = "care" | "studies";

export const SPACE_LABELS: Record<SpaceKey, string> = {
  care: "Mina Care",
  studies: "Études médecine",
};

export const SPACE_ROUTES: Record<SpaceKey, string> = {
  care: "/espace",
  studies: "/app/student",
};

const SPACE_KEY = "mina-selected-space";
const SPACE_USER_KEY = "mina-selected-space-user";

export function isSpaceKey(value: unknown): value is SpaceKey {
  return value === "care" || value === "studies";
}

export function getSelectedSpace(userId?: number): SpaceKey | null {
  try {
    const space = localStorage.getItem(SPACE_KEY);
    if (!isSpaceKey(space)) return null;
    if (userId === undefined || userId === null) return space;
    const storedUserId = localStorage.getItem(SPACE_USER_KEY);
    if (storedUserId && storedUserId !== String(userId)) return null;
    return space;
  } catch {
    return null;
  }
}

export function setSelectedSpace(space: SpaceKey, userId?: number): void {
  try {
    localStorage.setItem(SPACE_KEY, space);
    if (userId !== undefined && userId !== null) {
      localStorage.setItem(SPACE_USER_KEY, String(userId));
    } else {
      localStorage.removeItem(SPACE_USER_KEY);
    }
  } catch {
    // le stockage local peut être indisponible (navigation privée)
  }
}

export function clearSelectedSpace(): void {
  try {
    localStorage.removeItem(SPACE_KEY);
    localStorage.removeItem(SPACE_USER_KEY);
  } catch {
    // ignore
  }
}

export function studentEntryPath(user: { id?: number }): string {
  const space = getSelectedSpace(user.id);
  return space ? SPACE_ROUTES[space] : "/choose-space";
}

export function spaceForPath(pathname: string): SpaceKey | null {
  if (pathname === "/espace" || pathname.startsWith("/espace/")) return "care";
  if (pathname === "/app/student" || pathname.startsWith("/app/student/")) return "studies";
  return null;
}
