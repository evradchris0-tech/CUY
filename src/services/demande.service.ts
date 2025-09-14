const API_URL = 'http://192.168.1.123:3000/api/demandes';

export interface Demande {
  id: string;
  subject: string;
  description: string;
  status: 'En attente' | 'En cours' | 'Validée' | 'Rejetée';
  priority: 'Haute' | 'Normale' | 'Basse';
  user_id: number;
  direction_id?: number;
  direction_name?: string;
  sous_direction_id?: number;
  sous_direction_name?: string;
  service_id?: number;
  service_name?: string;
  assigned_to?: number;
  related_task_id?: number;
  submission_date: string;
  last_update: string;
  requester?: string;
  email?: string;
  assigned_user_name?: string;
  documents?: string[];
  comments?: Comment[];
  attachments?: DemandeAttachment[];
}

export interface DemandeAttachment {
  id: number;
  file_name: string;
  file_path: string;
  file_type: string;
  file_size: number;
  uploaded_by: number;
  uploaded_at: string;
}

export interface Service {
  id: number;
  name: string;
  description: string;
}

export interface Comment {
  user: string;
  role: string;
  date: string;
  content: string;
}

export interface CreateDemandeData {
  subject: string;
  description: string;
  priority: 'Haute' | 'Normale' | 'Basse';
  user_id: number;
  direction_id?: number;
  sous_direction_id?: number;
  service_id?: number;
  assigned_to?: number;
  attachments?: File[];
}

export interface UpdateDemandeData {
  subject?: string;
  description?: string;
  status?: 'En attente' | 'En cours' | 'Validée' | 'Rejetée';
}

class DemandeService {
  private getAuthHeaders() {
    const token = localStorage.getItem('token');
    return {
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : '',
    };
  }

  async getAllDemandes(): Promise<Demande[]> {
    try {
      const response = await fetch(`${API_URL}`, {
        method: 'GET',
        headers: this.getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Erreur lors de la récupération des demandes:', error);
      throw error;
    }
  }

  async getDemandeById(id: string): Promise<Demande> {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'GET',
        headers: this.getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Erreur lors de la récupération de la demande:', error);
      throw error;
    }
  }

  async getUserDemandes(userId: number): Promise<Demande[]> {
    try {
      const response = await fetch(`${API_URL}/user/${userId}`, {
        method: 'GET',
        headers: this.getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Erreur lors de la récupération des demandes utilisateur:', error);
      throw error;
    }
  }

  async createDemande(demandeData: CreateDemandeData): Promise<Demande> {
    try {
      const response = await fetch(`${API_URL}`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(demandeData),
      });

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Erreur lors de la création de la demande:', error);
      throw error;
    }
  }

  async updateDemande(id: string, updateData: UpdateDemandeData): Promise<Demande> {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(updateData),
      });

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Erreur lors de la mise à jour de la demande:', error);
      throw error;
    }
  }

  async deleteDemande(id: string): Promise<void> {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
        headers: this.getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }
    } catch (error) {
      console.error('Erreur lors de la suppression de la demande:', error);
      throw error;
    }
  }

  async getAllServices(): Promise<Service[]> {
    try {
      const response = await fetch(`${API_URL.replace('/demandes', '/services')}`, {
        method: 'GET',
        headers: this.getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Erreur lors de la récupération des services:', error);
      throw error;
    }
  }

  async getDemandesByService(serviceId: number): Promise<Demande[]> {
    try {
      const response = await fetch(`${API_URL}/service/${serviceId}`, {
        method: 'GET',
        headers: this.getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Erreur lors de la récupération des demandes par service:', error);
      throw error;
    }
  }

  async uploadAttachment(demandeId: string, file: File): Promise<DemandeAttachment> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('uploaded_by', localStorage.getItem('userId') || '1');

      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/${demandeId}/attachments`, {
        method: 'POST',
        headers: {
          'Authorization': token ? `Bearer ${token}` : '',
        },
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Erreur lors de l\'upload de la pièce jointe:', error);
      throw error;
    }
  }

  async downloadAttachment(attachmentId: number): Promise<void> {
    try {
      const response = await fetch(`${API_URL.replace('/demandes', '')}/demandes/attachments/${attachmentId}/download`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (!response.ok) {
        throw new Error('Erreur lors du téléchargement du fichier');
      }

      // Créer un lien de téléchargement
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      
      // Extraire le nom du fichier depuis les headers ou utiliser un nom par défaut
      const contentDisposition = response.headers.get('content-disposition');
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
      console.error('Erreur lors du téléchargement:', error);
      throw error;
    }
  }

  async updateAttachment(attachmentId: number, file: File): Promise<DemandeAttachment> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('updated_by', localStorage.getItem('userId') || '1');

      const response = await fetch(`${API_URL.replace('/demandes', '')}/demandes/attachments/${attachmentId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erreur lors de la mise à jour du fichier');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Erreur lors de la mise à jour du fichier:', error);
      throw error;
    }
  }

  async deleteAttachment(attachmentId: number): Promise<void> {
    try {
      const response = await fetch(`${API_URL.replace('/demandes', '')}/demandes/attachments/${attachmentId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erreur lors de la suppression du fichier');
      }
    } catch (error) {
      console.error('Erreur lors de la suppression du fichier:', error);
      throw error;
    }
  }

  async addComment(demandeId: string, comment: string, userId: number): Promise<Comment> {
    try {
      const response = await fetch(`${API_URL}/${demandeId}/comments`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify({ comment, user_id: userId }),
      });

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Erreur lors de l\'ajout du commentaire:', error);
      throw error;
    }
  }

  async getComments(demandeId: string): Promise<Comment[]> {
    try {
      const response = await fetch(`${API_URL}/${demandeId}/comments`, {
        method: 'GET',
        headers: this.getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Erreur lors de la récupération des commentaires:', error);
      throw error;
    }
  }

  async getAttachments(demandeId: string): Promise<DemandeAttachment[]> {
    try {
      const response = await fetch(`${API_URL}/${demandeId}/attachments`, {
        method: 'GET',
        headers: this.getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Erreur lors de la récupération des pièces jointes:', error);
      throw error;
    }
  }

  async assignDemande(demandeId: string, assignedTo: number): Promise<Demande> {
    try {
      const response = await fetch(`${API_URL}/${demandeId}/assign`, {
        method: 'PATCH',
        headers: this.getAuthHeaders(),
        body: JSON.stringify({ assigned_to: assignedTo }),
      });

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Erreur lors de l\'assignation de la demande:', error);
      throw error;
    }
  }

  async deleteDemande(demandeId: string): Promise<boolean> {
    try {
      const response = await fetch(`${API_URL}/${demandeId}`, {
        method: 'DELETE',
        headers: this.getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      return true;
    } catch (error) {
      console.error('Erreur lors de la suppression de la demande:', error);
      throw error;
    }
  }

  // Méthodes utilitaires pour le mapping des statuts
  mapStatusToFrench(status: string): 'En attente' | 'En cours' | 'Validée' | 'Rejetée' {
    const statusMap: { [key: string]: 'En attente' | 'En cours' | 'Validée' | 'Rejetée' } = {
      'pending': 'En attente',
      'in_progress': 'En cours',
      'approved': 'Validée',
      'rejected': 'Rejetée'
    };
    return statusMap[status] || 'En attente';
  }

  mapStatusToEnglish(status: 'En attente' | 'En cours' | 'Validée' | 'Rejetée'): string {
    const statusMap: { [key: string]: string } = {
      'En attente': 'pending',
      'En cours': 'in_progress',
      'Validée': 'approved',
      'Rejetée': 'rejected'
    };
    return statusMap[status] || 'pending';
  }
}

export const demandeService = new DemandeService();
export default demandeService;