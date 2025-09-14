import axios from 'axios';

const API_URL = 'http://192.168.1.123:3000/api/user-management';

export interface HierarchicalUser {
  id: number;
  name: string;
  email: string;
  role: 'superadmin' | 'directeur' | 'sous_directeur' | 'chef_service' | 'user';
  direction_id?: number;
  sous_direction_id?: number;
  service_id?: number;
  managed_by?: number;
  avatar?: string;
  created_at?: string;
  updated_at?: string;
  direction_name?: string;
  sous_direction_name?: string;
  service_name?: string;
  manager_name?: string;
  subordinates?: HierarchicalUser[];
}

export interface CreateHierarchicalUserData {
  name: string;
  email: string;
  password: string;
  role: 'directeur' | 'sous_directeur' | 'chef_service' | 'user';
  direction_id?: number;
  sous_direction_id?: number;
  service_id?: number;
  manager_id?: number;
  managed_by?: number;
}

export interface UpdateUserRoleData {
  role: 'directeur' | 'sous_directeur' | 'chef_service' | 'user';
  direction_id?: number;
  sous_direction_id?: number;
  service_id?: number;
}

export interface UserHierarchy {
  id: number;
  name: string;
  email: string;
  role: string;
  direction_id?: number;
  direction_name?: string;
  sous_direction_id?: number;
  sous_direction_name?: string;
  service_id?: number;
  service_name?: string;
  subordinates: UserHierarchy[];
  tasks_count: number;
  demandes_count: number;
}

class UserManagementService {
  private getAuthHeader() {
    const token = localStorage.getItem('token');
    return { Authorization: `Bearer ${token}` };
  }

  // Récupérer la hiérarchie complète des utilisateurs
  public async getUsersHierarchy(): Promise<UserHierarchy[]> {
    try {
      const response = await axios.get(`${API_URL}/users-hierarchy`, {
        headers: this.getAuthHeader()
      });
      return response.data.hierarchy || [];
    } catch (error: any) {
      console.error('Erreur lors de la récupération de la hiérarchie des utilisateurs:', error);
      throw new Error(error.response?.data?.message || 'Erreur lors de la récupération de la hiérarchie');
    }
  }

  // Récupérer les utilisateurs par direction
  public async getUsersByDirection(directionId: number): Promise<HierarchicalUser[]> {
    try {
      const response = await axios.get(`${API_URL}/users/direction/${directionId}`, {
        headers: this.getAuthHeader()
      });
      return response.data.users || [];
    } catch (error: any) {
      console.error('Erreur lors de la récupération des utilisateurs par direction:', error);
      throw new Error(error.response?.data?.message || 'Erreur lors de la récupération des utilisateurs');
    }
  }

  // Récupérer les utilisateurs par sous-direction
  public async getUsersBySousDirection(sousDirectionId: number): Promise<HierarchicalUser[]> {
    try {
      const response = await axios.get(`${API_URL}/users/sous-direction/${sousDirectionId}`, {
        headers: this.getAuthHeader()
      });
      return response.data.users || [];
    } catch (error: any) {
      console.error('Erreur lors de la récupération des utilisateurs par sous-direction:', error);
      throw new Error(error.response?.data?.message || 'Erreur lors de la récupération des utilisateurs');
    }
  }

  // Récupérer les utilisateurs par service
  public async getUsersByService(serviceId: number): Promise<HierarchicalUser[]> {
    try {
      const response = await axios.get(`${API_URL}/users/service/${serviceId}`, {
        headers: this.getAuthHeader()
      });
      return response.data.users || [];
    } catch (error: any) {
      console.error('Erreur lors de la récupération des utilisateurs par service:', error);
      throw new Error(error.response?.data?.message || 'Erreur lors de la récupération des utilisateurs');
    }
  }

  // Créer un nouvel utilisateur
  public async createUser(userData: CreateHierarchicalUserData): Promise<HierarchicalUser> {
    try {
      const response = await axios.post(`${API_URL}/create`, userData, {
        headers: this.getAuthHeader()
      });
      return response.data.user;
    } catch (error: any) {
      console.error('Erreur lors de la création de l\'utilisateur:', error);
      throw new Error(error.response?.data?.message || 'Erreur lors de la création de l\'utilisateur');
    }
  }

  // Mettre à jour le rôle d'un utilisateur
  public async updateUserRole(userId: number, roleData: UpdateUserRoleData): Promise<HierarchicalUser> {
    try {
      const response = await axios.put(`${API_URL}/users/${userId}/role`, roleData, {
        headers: this.getAuthHeader()
      });
      return response.data.user;
    } catch (error: any) {
      console.error('Erreur lors de la mise à jour du rôle:', error);
      throw new Error(error.response?.data?.message || 'Erreur lors de la mise à jour du rôle');
    }
  }

  // Supprimer un utilisateur
  public async deleteUser(userId: number): Promise<void> {
    try {
      await axios.delete(`${API_URL}/user-management/${userId}`, {
        headers: this.getAuthHeader()
      });
    } catch (error: any) {
      console.error('Erreur lors de la suppression de l\'utilisateur:', error);
      throw new Error(error.response?.data?.message || 'Erreur lors de la suppression de l\'utilisateur');
    }
  }

  // Récupérer tous les utilisateurs que l'utilisateur actuel peut gérer
  public async getManagedUsers(): Promise<HierarchicalUser[]> {
    try {
      const response = await axios.get(`${API_URL}/managed-users`, {
        headers: this.getAuthHeader()
      });
      return response.data.users || [];
    } catch (error: any) {
      console.error('Erreur lors de la récupération des utilisateurs gérés:', error);
      throw new Error(error.response?.data?.message || 'Erreur lors de la récupération des utilisateurs gérés');
    }
  }

  // Récupérer les utilisateurs disponibles pour être assignés comme managers
  public async getAvailableManagers(directionId?: number, sousDirectionId?: number, serviceId?: number): Promise<HierarchicalUser[]> {
    try {
      let url = `${API_URL}/available-managers`;
      const params = new URLSearchParams();
      
      if (directionId) params.append('direction_id', directionId.toString());
      if (sousDirectionId) params.append('sous_direction_id', sousDirectionId.toString());
      if (serviceId) params.append('service_id', serviceId.toString());
      
      if (params.toString()) {
        url += `?${params.toString()}`;
      }
      
      const response = await axios.get(url, {
        headers: this.getAuthHeader()
      });
      return response.data.managers || [];
    } catch (error: any) {
      console.error('Erreur lors de la récupération des managers disponibles:', error);
      throw new Error(error.response?.data?.message || 'Erreur lors de la récupération des managers');
    }
  }

  // Récupérer les statistiques des utilisateurs par service
  public async getUserStatsByService(): Promise<any> {
    try {
      const response = await axios.get(`${API_URL}/stats/by-service`, {
        headers: this.getAuthHeader()
      });
      return response.data.stats || {};
    } catch (error: any) {
      console.error('Erreur lors de la récupération des statistiques:', error);
      throw new Error(error.response?.data?.message || 'Erreur lors de la récupération des statistiques');
    }
  }

  // Récupérer un utilisateur par ID avec ses relations hiérarchiques
  public async getUserById(userId: number): Promise<HierarchicalUser> {
    try {
      const response = await axios.get(`${API_URL}/users/${userId}`, {
        headers: this.getAuthHeader()
      });
      return response.data.user;
    } catch (error: any) {
      console.error('Erreur lors de la récupération de l\'utilisateur:', error);
      throw new Error(error.response?.data?.message || 'Erreur lors de la récupération de l\'utilisateur');
    }
  }
}

export const userManagementService = new UserManagementService();
export default userManagementService;