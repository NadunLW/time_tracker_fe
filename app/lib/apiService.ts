import axios, { AxiosInstance } from 'axios';

export interface Task {
    id: string;
    name: string;
    goal_hours_per_day: number;
    total_duration: number;

}

export interface Session {
    id: string;
    task_id: string;
    start_time: string;
    end_time: string;
    active: boolean;
}

export interface StartSessionResponse {
    message: string;
    session_id: number;
}

export interface StopSessionResponse {
    message: string;
    duration_seconds: number;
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

// Create a new Session
export async function startSession(task_id: number): Promise<StartSessionResponse> {
    try{
        const response = await apiClient.post<StartSessionResponse>(`/sessions/start?task_id=${task_id}`);
        return response.data;
    } catch (error) {
            console.error('Error creating session:', error);
            throw error;
    }
}

export async function stopSession(session_id: number): Promise<StopSessionResponse> {
    try{
        const response = await apiClient.post<StopSessionResponse>(`/sessions/stop?session_id=${session_id}`);
        return response.data;
    } catch (error) {
            console.error('Error stopping session:', error);
            throw error;
    }
}