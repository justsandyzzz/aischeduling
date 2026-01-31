
import { TimetableState } from '../types';

const API_BASE = '/api';

export const api = {
    fetchInitialData: async (): Promise<TimetableState> => {
        const response = await fetch(`${API_BASE}/initial-data`);
        if (!response.ok) {
            throw new Error('Failed to fetch initial data');
        }
        return response.json();
    },

    syncData: async (data: TimetableState): Promise<void> => {
        const response = await fetch(`${API_BASE}/sync`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data),
        });
        if (!response.ok) {
            throw new Error('Failed to sync data');
        }
    }
};
