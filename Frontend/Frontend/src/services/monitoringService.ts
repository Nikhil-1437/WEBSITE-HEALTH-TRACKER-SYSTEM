import { UptimeCheck, UptimeStatistics, Website } from '../types/monitoring';
import { authService } from './AuthenticationService';

const API_BASE_URL = 'http://localhost:8081/api/monitor';

// A helper function to create authenticated headers
const getAuthHeaders = () => {
    const token = authService.getToken();
    if (!token) {
        // In a real app, you might redirect to login here
        throw new Error('No authentication token found. Please log in.');
    }
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
    };
};

// --- API Service Implementation ---

const getWebsites = async (): Promise<Website[]> => {
    // NOTE: You'll need to create a new endpoint in your Spring backend
    // to fetch all websites for the logged-in user.
    // For now, this will fail until that endpoint is created.
    // Example endpoint: GET /api/monitor/websites
    const response = await fetch(`${API_BASE_URL}/websites`, { headers: getAuthHeaders() });
    if (!response.ok) {
        throw new Error('Failed to fetch websites.');
    }
    return response.json();
};

const addWebsite = async (name: string, url: string): Promise<Website> => {
  const response = await fetch(`${API_BASE_URL}/websites`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ name, url }),
  });
  if (!response.ok) {
    throw new Error('Failed to add website.');
  }
  return response.json();
};

const getUptimeChecks = async (websiteUrl: string, days: number = 7): Promise<UptimeCheck[]> => {
  const response = await fetch(`${API_BASE_URL}/history?url=${encodeURIComponent(websiteUrl)}&hours=${days * 24}`, {
    headers: getAuthHeaders(),
  });
  if (!response.ok) {
    throw new Error('Failed to fetch uptime checks.');
  }
  const data = await response.json();
  // Assuming the backend returns a property that exists on UptimeCheck
  return data.map((check: UptimeCheck) => ({ ...check, checkedAt: new Date(check.checkedAt) })); // Change 'timestamp' to 'checkedAt'
};

const getStatistics = async (websiteUrl: string, days: number = 30): Promise<UptimeStatistics[]> => {
    // NOTE: You will need to create an endpoint in your Spring backend
    // for fetching aggregated statistics.
    // Example endpoint: GET /api/monitor/statistics?url=...&days=...
    const response = await fetch(`${API_BASE_URL}/statistics?url=${encodeURIComponent(websiteUrl)}&days=${days}`, {
        headers: getAuthHeaders(),
    });
    if (!response.ok) {
        throw new Error('Failed to fetch statistics.');
    }
    return response.json();
};


export const monitoringService = {
    getWebsites,
    addWebsite,
    getUptimeChecks,
    getStatistics,
};
