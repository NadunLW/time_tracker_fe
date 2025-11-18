import axios, { AxiosInstance } from 'axios';

export interface Task {
    id: string;
    name: string;
    goal_hours_per_day: number;
}

export interface newTask {
    name: string;
    goal_hours_per_day: number;
}

const API_URL = 'http://localhost:8000/';

const apiClient: AxiosInstance = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 5000,
});

// Fetch all tasks
export async function fetchAllTasks(): Promise<Task[]> {
    try{
        const response = await apiClient.get<Task[]>('/tasks/');
        return response.data;
    } catch (error) {
            console.error('Error fetching tasks:', error);
            throw error;
    }
}

// Fetch a single task by ID
export async function fetchTask(id: number): Promise<Task> {
    try{
        console.log("Fetching task with id: ", id)
        const response = await apiClient.get<Task>(`/tasks/${id}`);
        return response.data;
    } catch (error) {
            console.error('Error fetching task:', error);
            throw error;
    }
}

// Create a new task
export async function createTask(name: string, ghpd: number): Promise<Task> {
    try{
        const response = await apiClient.post<Task>(`/tasks/?name=${name}&goal_hours_per_day=${ghpd}`);
        return response.data;
    } catch (error) {
            console.error('Error creating task:', error);
            throw error;
    }
}