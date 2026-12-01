const STORAGE_KEY = "ecocharge_user_id";

export function getUserId(): string {
    const existingId = localStorage.getItem(STORAGE_KEY);

    if (existingId) {
        return existingId;
    }

    const newId = crypto.randomUUID();

    localStorage.setItem(STORAGE_KEY, newId);

    return newId;
}