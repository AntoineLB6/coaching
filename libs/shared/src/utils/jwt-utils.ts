export function decodeJwt(token: string): { exp: number } | null {
    try {
        const payload = token.split('.')[1];
        const decoded = JSON.parse(atob(payload));
        return decoded;
    } catch {
        return null;
    }
}

export function isTokenExpiredOrNear(expiresAtKey = 'accessTokenExpiresAt'): boolean {
    const expiresAtStr = localStorage.getItem(expiresAtKey);
    if (!expiresAtStr) return true;

    const expiresAt = parseInt(expiresAtStr, 10);
    const now = Date.now();
    const threshold = 60 * 1000;

    return now >= expiresAt - threshold;
}
