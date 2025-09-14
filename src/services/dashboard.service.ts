import axios from 'axios';

const API_URL = '/api/dashboard';

export interface DashboardStats {
  demandes: {
    total: number;
    en_attente: number;
    en_cours: number;
    terminees: number;
  };
  taches: {
    total: number;
    non_commencees: number;
    en_cours: number;
    terminees: number;
  };
  users?: {
    total_users: number;
  };
}

export interface RecentDemande {
  id: number;
  subject: string;
  status: string;
  priority: string;
  submission_date: string;
  user_name: string;
  service_name: string;
}

export interface RecentTask {
  id: number;
  title: string;
  status: string;
  priority: string;
  created_at: string;
  assigned_to_name: string;
}

export interface RecentActivity {
  type: 'demande' | 'tache';
  id: number;
  title: string;
  status: string;
  date: string;
  user_name: string;
}

export interface PerformanceData {
  name: string;
  tasks: number;
  demandes: number;
}

class DashboardService {
  private getAuthHeader() {
    const token = localStorage.getItem('token');
    return { Authorization: `Bearer ${token}` };
  }

  public async getDashboardStats(): Promise<DashboardStats> {
    try {
      const response = await axios.get(`${API_URL}/stats`, {
        headers: this.getAuthHeader()
      });
      
      return response.data;
    } catch (error) {
      console.error('Erreur getDashboardStats:', error);
      throw error;
    }
  }

  public async getRecentDemandes(limit: number = 5): Promise<RecentDemande[]> {
    try {
      const response = await axios.get(`${API_URL}/recent-demandes`, {
        headers: this.getAuthHeader(),
        params: { limit }
      });
      
      return response.data;
    } catch (error) {
      console.error('Erreur getRecentDemandes:', error);
      throw error;
    }
  }

  public async getRecentTasks(limit: number = 5): Promise<RecentTask[]> {
    try {
      const response = await axios.get(`${API_URL}/recent-tasks`, {
        headers: this.getAuthHeader(),
        params: { limit }
      });
      
      return response.data;
    } catch (error) {
      console.error('Erreur getRecentTasks:', error);
      throw error;
    }
  }

  public async getRecentActivities(limit: number = 10): Promise<RecentActivity[]> {
    try {
      const response = await axios.get(`${API_URL}/recent-activities`, {
        headers: this.getAuthHeader(),
        params: { limit }
      });
      
      return response.data;
    } catch (error) {
      console.error('Erreur getRecentActivities:', error);
      throw error;
    }
  }

  public async getPerformanceData(months: number = 6): Promise<PerformanceData[]> {
    try {
      const response = await axios.get(`${API_URL}/performance-data`, {
        headers: this.getAuthHeader(),
        params: { months }
      });
      
      return response.data;
    } catch (error) {
      console.error('Erreur getPerformanceData:', error);
      throw error;
    }
  }
}

export default new DashboardService();