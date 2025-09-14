import axios from 'axios';

const API_URL = 'http://localhost:3000/api';

// Interface pour les notifications
export interface Notification {
  id: number;
  title: string;
  message: string;
  type: 'task' | 'request' | 'message' | 'deadline' | 'collaboration' | 'invitation' | 'user-created';
  status: 'unread' | 'read';
  user_id: number;
  related_id?: number;
  related_type?: string;
  created_at: string;
}

export interface CreateNotificationData {
  title: string;
  message: string;
  type: 'task' | 'request' | 'message' | 'deadline' | 'collaboration' | 'invitation' | 'user-created';
  user_id: number;
  related_id?: number;
  related_type?: string;
}

class NotificationService {
  private getAuthHeaders() {
    const token = localStorage.getItem('token');
    return {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    };
  }

  // Obtenir toutes les notifications de l'utilisateur connecté
  async getNotifications(page: number = 1, limit: number = 50): Promise<Notification[]> {
    try {
      const response = await axios.get(
        `${API_URL}/notifications?page=${page}&limit=${limit}`,
        this.getAuthHeaders()
      );
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des notifications:', error);
      throw error;
    }
  }

  // Obtenir le nombre de notifications non lues
  async getUnreadCount(): Promise<number> {
    try {
      const response = await axios.get(
        `${API_URL}/notifications/unread-count`,
        this.getAuthHeaders()
      );
      return response.data.count;
    } catch (error) {
      console.error('Erreur lors de la récupération du nombre de notifications non lues:', error);
      throw error;
    }
  }

  // Marquer une notification comme lue
  async markAsRead(notificationId: number): Promise<void> {
    try {
      await axios.put(
        `${API_URL}/notifications/${notificationId}/read`,
        {},
        this.getAuthHeaders()
      );
    } catch (error) {
      console.error('Erreur lors du marquage de la notification comme lue:', error);
      throw error;
    }
  }

  // Marquer toutes les notifications comme lues
  async markAllAsRead(): Promise<void> {
    try {
      await axios.put(
        `${API_URL}/notifications/mark-all-read`,
        {},
        this.getAuthHeaders()
      );
    } catch (error) {
      console.error('Erreur lors du marquage de toutes les notifications comme lues:', error);
      throw error;
    }
  }

  // Supprimer une notification
  async deleteNotification(notificationId: number): Promise<void> {
    try {
      await axios.delete(
        `${API_URL}/notifications/${notificationId}`,
        this.getAuthHeaders()
      );
    } catch (error) {
      console.error('Erreur lors de la suppression de la notification:', error);
      throw error;
    }
  }

  // Créer une nouvelle notification (pour les admins)
  async createNotification(data: CreateNotificationData): Promise<Notification> {
    try {
      const response = await axios.post(
        `${API_URL}/notifications`,
        data,
        this.getAuthHeaders()
      );
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la création de la notification:', error);
      throw error;
    }
  }

  // Obtenir les notifications par type
  async getNotificationsByType(type: string): Promise<Notification[]> {
    try {
      const response = await axios.get(
        `${API_URL}/notifications/type/${type}`,
        this.getAuthHeaders()
      );
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des notifications par type:', error);
      throw error;
    }
  }

  // Obtenir les notifications non lues
  async getUnreadNotifications(): Promise<Notification[]> {
    try {
      const response = await axios.get(
        `${API_URL}/notifications/unread`,
        this.getAuthHeaders()
      );
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des notifications non lues:', error);
      throw error;
    }
  }
}

export default new NotificationService();