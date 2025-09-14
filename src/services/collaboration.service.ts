import axios from 'axios';

const API_URL = '/api';

// Interface pour les collaborations
export interface Collaboration {
  id: number;
  name: string;
  description?: string;
  task_id?: number;
  task_title?: string;
  member_count: number;
  user_role: 'admin' | 'member';
  members?: CollaborationMember[];
  created_at: string;
  updated_at: string;
}

export interface CollaborationMember {
  id: number;
  name: string;
  email: string;
  avatar?: string;
  role: 'admin' | 'member';
  joined_at: string;
}

export interface CreateCollaborationData {
  name: string;
  description?: string;
  task_id?: number;
  visibility?: 'public' | 'service' | 'private';
  type?: 'group' | 'private' | 'service';
  invited_users?: number[];
}

export interface AddMemberData {
  user_id: number;
  role?: 'admin' | 'member';
}

class CollaborationService {
  private getAuthHeaders() {
    const token = localStorage.getItem('token');
    return {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    };
  }

  // Obtenir toutes les collaborations de l'utilisateur
  async getUserCollaborations(): Promise<Collaboration[]> {
    try {
      const response = await axios.get(`${API_URL}/collaborations`, this.getAuthHeaders());
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des collaborations:', error);
      throw error;
    }
  }

  // Créer une nouvelle collaboration
  async createCollaboration(data: CreateCollaborationData): Promise<Collaboration> {
    try {
      const response = await axios.post(`${API_URL}/collaborations`, data, this.getAuthHeaders());
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la création de la collaboration:', error);
      throw error;
    }
  }

  // Obtenir les détails d'une collaboration
  async getCollaborationDetails(id: number): Promise<Collaboration> {
    try {
      const response = await axios.get(`${API_URL}/collaborations/${id}`, this.getAuthHeaders());
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des détails:', error);
      throw error;
    }
  }

  // Ajouter un membre à une collaboration
  async addMember(collaborationId: number, data: AddMemberData): Promise<CollaborationMember> {
    try {
      const response = await axios.post(
        `${API_URL}/collaborations/${collaborationId}/members`,
        data,
        this.getAuthHeaders()
      );
      return response.data;
    } catch (error) {
      console.error('Erreur lors de l\'ajout du membre:', error);
      throw error;
    }
  }

  // Retirer un membre d'une collaboration
  async removeMember(collaborationId: number, userId: number): Promise<void> {
    try {
      await axios.delete(
        `${API_URL}/collaborations/${collaborationId}/members/${userId}`,
        this.getAuthHeaders()
      );
    } catch (error) {
      console.error('Erreur lors de la suppression du membre:', error);
      throw error;
    }
  }

  // Modifier le rôle d'un membre
  async updateMemberRole(collaborationId: number, userId: number, role: 'admin' | 'member'): Promise<void> {
    try {
      await axios.put(
        `${API_URL}/collaborations/${collaborationId}/members/${userId}/role`,
        { role },
        this.getAuthHeaders()
      );
    } catch (error) {
      console.error('Erreur lors de la modification du rôle:', error);
      throw error;
    }
  }

  // Supprimer une collaboration
  async deleteCollaboration(id: number): Promise<void> {
    try {
      await axios.delete(`${API_URL}/collaborations/${id}`, this.getAuthHeaders());
    } catch (error) {
      console.error('Erreur lors de la suppression de la collaboration:', error);
      throw error;
    }
  }
}

const collaborationService = new CollaborationService();
export { CollaborationService };
export default collaborationService;