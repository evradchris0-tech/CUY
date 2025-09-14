import axios from 'axios';

const API_URL = 'http://192.168.1.123:3000/api/tasks';

export interface Task {
  id: number;
  title: string;
  description?: string;
  status: 'notStarted' | 'inProgress' | 'completed';
  priority: 'low' | 'medium' | 'high';
  progress: number;
  deadline?: string;
  user_id?: number;
  created_by?: number;
  direction_id?: number;
  direction_name?: string;
  sous_direction_id?: number;
  sous_direction_name?: string;
  service_id?: number;
  service_name?: string;
  department?: string;
  created_at: string;
  updated_at: string;
  assigned_to_name?: string;
  assigned_to_avatar?: string;
  created_by_name?: string;
  attachments?: TaskAttachment[];
}

export interface TaskAttachment {
  id: number;
  task_id: number;
  file_name: string;
  file_path: string;
  file_type: string;
  file_size: number;
  uploaded_by: number;
  uploaded_by_name?: string;
  uploaded_at: string;
}

export interface CreateTaskData {
  title: string;
  description?: string;
  status?: 'notStarted' | 'inProgress' | 'completed';
  priority?: 'low' | 'medium' | 'high';
  progress?: number;
  deadline?: string;
  user_id?: number;
  direction_id?: number;
  sous_direction_id?: number;
  service_id?: number;
  department?: string;
}

export interface UpdateTaskData {
  title?: string;
  description?: string;
  status?: 'notStarted' | 'inProgress' | 'completed';
  priority?: 'low' | 'medium' | 'high';
  progress?: number;
  deadline?: string;
  user_id?: number;
  direction_id?: number;
  sous_direction_id?: number;
  service_id?: number;
  department?: string;
}

class TaskService {
  private getAuthHeader() {
    const token = localStorage.getItem('token');
    if (!token) {
      throw new Error('Token d\'authentification non trouvé');
    }
    return { Authorization: `Bearer ${token}` };
  }

  public async getAllTasks(): Promise<Task[]> {
    try {
      const response = await axios.get(`${API_URL}`, {
        headers: this.getAuthHeader()
      });
      
      if (!response.data || !response.data.tasks) {
        console.error('Format de données invalide reçu du serveur:', response.data);
        return [];
      }
      
      return response.data.tasks;
    } catch (error: any) {
      if (axios.isAxiosError(error)) {
        console.error('Erreur Axios lors de la récupération des tâches:', {
          message: error.message,
          status: error.response?.status,
          statusText: error.response?.statusText,
          data: error.response?.data
        });
      } else {
        console.error('Erreur non-Axios lors de la récupération des tâches:', error);
      }
      return [];
    }
  }

  public async getTaskById(id: number): Promise<Task | null> {
    try {
      const response = await axios.get(`${API_URL}/${id}`, {
        headers: this.getAuthHeader()
      });
      
      if (!response.data || !response.data.task) {
        console.error('Format de données invalide reçu du serveur:', response.data);
        return null;
      }
      
      return response.data.task;
    } catch (error) {
      console.error(`Erreur lors de la récupération de la tâche ${id}:`, error);
      return null;
    }
  }

  public async getTasksByUser(userId: number): Promise<Task[]> {
    try {
      const response = await axios.get(`${API_URL}/user/${userId}`, {
        headers: this.getAuthHeader()
      });
      
      if (!response.data || !response.data.tasks) {
        console.error('Format de données invalide reçu du serveur:', response.data);
        return [];
      }
      
      return response.data.tasks;
    } catch (error) {
      console.error(`Erreur lors de la récupération des tâches de l'utilisateur ${userId}:`, error);
      return [];
    }
  }

  public async createTask(taskData: CreateTaskData): Promise<Task | null> {
    try {
      const response = await axios.post(`${API_URL}`, taskData, {
        headers: this.getAuthHeader()
      });
      
      if (!response.data || !response.data.task) {
        console.error('Format de données invalide reçu du serveur:', response.data);
        return null;
      }
      
      return response.data.task;
    } catch (error) {
      console.error('Erreur lors de la création de la tâche:', error);
      return null;
    }
  }

  public async updateTask(id: number, taskData: UpdateTaskData): Promise<Task | null> {
    try {
      const headers = this.getAuthHeader();
      const response = await axios.put(`${API_URL}/${id}`, taskData, { headers });
      
      if (!response.data || !response.data.task) {
        console.error('Format de données invalide reçu du serveur:', response.data);
        throw new Error('Format de données invalide reçu du serveur');
      }
      
      return response.data.task;
    } catch (error: any) {
      if (axios.isAxiosError(error) && error.response?.status === 403) {
        console.error('Erreur d\'authentification lors de la mise à jour de la tâche:', error);
        throw new Error('Vous n\'avez pas les droits nécessaires pour modifier cette tâche');
      }
      console.error(`Erreur lors de la mise à jour de la tâche ${id}:`, error);
      throw error;
    }
  }

  public async deleteTask(id: number): Promise<boolean> {
    try {
      const response = await axios.delete(`${API_URL}/${id}`, {
        headers: this.getAuthHeader()
      });
      
      return response.status === 200;
    } catch (error) {
      console.error(`Erreur lors de la suppression de la tâche ${id}:`, error);
      return false;
    }
  }

  public async addTaskAttachment(taskId: number, file: File): Promise<any> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await axios.post(`${API_URL}/${taskId}/attachments`, formData, {
        headers: {
          ...this.getAuthHeader(),
          'Content-Type': 'multipart/form-data'
        }
      });
      
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de l'ajout de la pièce jointe à la tâche ${taskId}:`, error);
      throw error;
    }
  }

  public async getTaskAttachments(taskId: number): Promise<any[]> {
    try {
      const response = await axios.get(`${API_URL}/${taskId}/attachments`, {
        headers: this.getAuthHeader()
      });
      
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la récupération des attachements de la tâche ${taskId}:`, error);
      return [];
    }
  }

  public async downloadTaskAttachment(attachmentId: number): Promise<void> {
    try {
      const response = await axios.get(`${API_URL}/attachments/${attachmentId}/download`, {
        headers: this.getAuthHeader(),
        responseType: 'blob'
      });
      
      // Créer un lien de téléchargement
      const blob = new Blob([response.data]);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      
      // Extraire le nom du fichier depuis les headers ou utiliser un nom par défaut
      const contentDisposition = response.headers['content-disposition'];
      let filename = 'fichier';
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename="(.+)"/i);
        if (filenameMatch) {
          filename = filenameMatch[1];
        }
      }
      
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error(`Erreur lors du téléchargement de la pièce jointe ${attachmentId}:`, error);
      throw error;
    }
  }

  public async deleteTaskAttachment(attachmentId: number): Promise<boolean> {
    try {
      const response = await axios.delete(`${API_URL}/attachments/${attachmentId}`, {
        headers: this.getAuthHeader()
      });
      
      return response.status === 200;
    } catch (error) {
      console.error(`Erreur lors de la suppression de la pièce jointe ${attachmentId}:`, error);
      return false;
    }
  }
}

export const taskService = new TaskService();