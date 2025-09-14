import axios from 'axios';

const API_URL = '/api/users';

export interface User {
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
  avatar?: string;
  created_at?: string;
  updated_at?: string;
  status?: string; // Pour la compatibilité avec l'interface existante
}

export interface CreateUserData {
  name: string;
  email: string;
  password: string;
  role?: string;
  direction_id?: number;
  sous_direction_id?: number;
  service_id?: number;
  avatar?: string;
  managed_by?: number; // Ajouter le champ managed_by
}

export interface UpdateUserData {
  name?: string;
  email?: string;
  role?: string;
  direction_id?: number;
  sous_direction_id?: number;
  service_id?: number;
  avatar?: string;
}

export interface UpdatePasswordData {
  password: string;
}

class UserService {
  private getAuthHeader() {
    const token = localStorage.getItem('token');
    return { Authorization: `Bearer ${token}` };
  }

  public async getAllUsers(): Promise<User[]> {
    try {
      const response = await axios.get(`${API_URL}`, {
        headers: this.getAuthHeader()
      });
      
      if (!response.data || !response.data.users) {
        console.error('Format de données invalide reçu du serveur:', response.data);
        return [];
      }
      
      return response.data.users.map((user: any) => ({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        direction_id: user.direction_id,
        direction_name: user.direction_name,
        sous_direction_id: user.sous_direction_id,
        sous_direction_name: user.sous_direction_name,
        service_id: user.service_id,
        service_name: user.service_name,
        avatar: user.avatar,
        created_at: user.created_at,
        updated_at: user.updated_at,
        // Ajouter le statut pour la compatibilité avec l'interface existante
        status: 'Actif' // Par défaut, tous les utilisateurs sont actifs
      }));
    } catch (error) {
      console.error('Erreur lors de la récupération des utilisateurs:', error);
      return [];
    }
  }

  public async getUserById(id: number): Promise<User | null> {
    try {
      const response = await axios.get(`${API_URL}/${id}`, {
        headers: this.getAuthHeader()
      });
      
      if (!response.data || !response.data.user) {
        console.error('Format de données invalide reçu du serveur:', response.data);
        return null;
      }
      
      const user = response.data.user;
      return {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        direction_id: user.direction_id,
        direction_name: user.direction_name,
        sous_direction_id: user.sous_direction_id,
        sous_direction_name: user.sous_direction_name,
        service_id: user.service_id,
        service_name: user.service_name,
        avatar: user.avatar,
        created_at: user.created_at,
        updated_at: user.updated_at,
        status: 'Actif' // Par défaut
      };
    } catch (error) {
      console.error(`Erreur lors de la récupération de l'utilisateur ${id}:`, error);
      return null;
    }
  }

  public async getUsersByService(serviceId: number): Promise<User[]> {
    try {
      const response = await axios.get(`${API_URL}/service/${serviceId}`, {
        headers: this.getAuthHeader()
      });
      
      if (!response.data || !response.data.users) {
        console.error('Format de données invalide reçu du serveur:', response.data);
        return [];
      }
      
      return response.data.users.map((user: any) => ({
        ...user,
        status: 'Actif' // Par défaut
      }));
    } catch (error) {
      console.error(`Erreur lors de la récupération des utilisateurs du service ${serviceId}:`, error);
      return [];
    }
  }

  public async createUser(userData: CreateUserData): Promise<User | null> {
    try {
      const response = await axios.post(`${API_URL}`, userData, {
        headers: this.getAuthHeader()
      });
      
      if (!response.data || !response.data.user) {
        console.error('Format de données invalide reçu du serveur:', response.data);
        return null;
      }
      
      return {
        ...response.data.user,
        status: 'Actif'
      };
    } catch (error) {
      console.error('Erreur lors de la création de l\'utilisateur:', error);
      throw error;
    }
  }

  public async updateUser(id: number, userData: UpdateUserData): Promise<User | null> {
    try {
      const response = await axios.put(`${API_URL}/${id}`, userData, {
        headers: this.getAuthHeader()
      });
      
      if (!response.data || !response.data.user) {
        console.error('Format de données invalide reçu du serveur:', response.data);
        return null;
      }
      
      return {
        ...response.data.user,
        status: 'Actif'
      };
    } catch (error) {
      console.error(`Erreur lors de la mise à jour de l'utilisateur ${id}:`, error);
      throw error;
    }
  }

  public async updateUserPassword(id: number, passwordData: UpdatePasswordData): Promise<boolean> {
    try {
      const response = await axios.put(`${API_URL}/${id}/password`, passwordData, {
        headers: this.getAuthHeader()
      });
      
      return response.status === 200;
    } catch (error) {
      console.error(`Erreur lors de la mise à jour du mot de passe de l'utilisateur ${id}:`, error);
      throw error;
    }
  }

  public async deleteUser(id: number): Promise<boolean> {
    try {
      const response = await axios.delete(`${API_URL}/${id}`, {
        headers: this.getAuthHeader()
      });
      
      return response.status === 200;
    } catch (error) {
      console.error(`Erreur lors de la suppression de l'utilisateur ${id}:`, error);
      throw error;
    }
  }
}

export const userService = new UserService();