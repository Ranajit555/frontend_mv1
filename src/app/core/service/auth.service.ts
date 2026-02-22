import { Injectable } from '@angular/core';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private readonly TOKEN_KEY = 'auth_token';

    constructor() { }

    /**
     * Retrieves the JWT token from local storage.
     */
    getToken(): string | null {
        return localStorage.getItem(this.TOKEN_KEY);
    }

    /**
     * Saves the JWT token to local storage.
     */
    setToken(token: string): void {
        localStorage.setItem(this.TOKEN_KEY, token);
    }

    /**
     * Removes the JWT token from local storage.
     */
    clearToken(): void {
        localStorage.removeItem(this.TOKEN_KEY);
    }

    /**
     * Gets the mocked user ID needed for notifications.
     */
    getUserId(): number | null {
        return 1;
    }

    /**
     * Checks if the user is authenticated (has a token).
     * Note: Doesn't validate token expiration yet.
     */
    isAuthenticated(): boolean {
        return !!this.getToken();
    }
}
