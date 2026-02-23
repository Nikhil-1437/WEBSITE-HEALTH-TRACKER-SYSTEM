const API_BASE_URL = 'http://localhost:8081/api/auth';

// Stores the JWT in localStorage for persistence across browser sessions
const setToken = (token: string) => {
    localStorage.setItem('authToken', token);
};

// Retrieves the JWT from localStorage
const getToken = (): string | null => {
    return localStorage.getItem('authToken');
};

// Removes the JWT from localStorage on logout
const removeToken = () => {
    localStorage.removeItem('authToken');
};

const register = async (username: string, email: string, password: string) => {
    const response = await fetch(`${API_BASE_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password }),
    });
    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Registration failed: ${errorText}`);
    }
    return response.text();
};

const login = async (username: string, password: string) => {
    const response = await fetch(`${API_BASE_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
    });
    if (!response.ok) {
        throw new Error('Login failed: Invalid credentials');
    }
    const data = await response.json();
    if (data.token) {
        setToken(data.token);
    }
    return data;
};

const logout = () => {
    removeToken();
};

export const authService = {
    register,
    login,
    logout,
    getToken,
};
