const RETURN_TO_STORAGE_KEY = "eventos:returnTo";

export function getEventReturnPath(value: string | null | undefined): string | null {
  if (!value) return null;

  const validPath =
    /^\/eventos\/(?:[1-9]\d*(?:\/actividades\/[1-9]\d*(?:\/reservar)?)?|privado\/[a-zA-Z0-9-]+)\/?$/.test(
      value.trim(),
    );
  return validPath ? value.trim().replace(/\/$/, "") : null;
}

export function getAuthPathWithReturnUrl(
  authPath: "/login" | "/registro",
  returnPath: string | null | undefined,
): string {
  const validReturnPath = getEventReturnPath(returnPath);
  if (!validReturnPath) return authPath;

  const searchParams = new URLSearchParams({ returnTo: validReturnPath });
  return `${authPath}?${searchParams.toString()}`;
}

export function savePendingReturnPath(path: string | null | undefined): void {
  if (typeof window === "undefined") return;
  const validPath = getEventReturnPath(path);
  if (validPath) {
    window.sessionStorage.setItem(RETURN_TO_STORAGE_KEY, validPath);
  }
}

export function readPendingReturnPath(): string | null {
  if (typeof window === "undefined") return null;
  return getEventReturnPath(window.sessionStorage.getItem(RETURN_TO_STORAGE_KEY));
}

export function clearPendingReturnPath(): void {
  if (typeof window === "undefined") return;
  window.sessionStorage.removeItem(RETURN_TO_STORAGE_KEY);
}
