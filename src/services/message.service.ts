import axios from 'axios';

const API_URL = '/api';

// Interface pour les messages
export interface Message {
  id: number;
  collaboration_id: number;
  sender_id: number;
  sender_name: string;
  sender_avatar?: string;
  content?: string;
  message_type: 'text' | 'file' | 'image';
  file_url?: string;
  file_name?: string;
  is_edited: boolean;
  created_at: string;
  updated_at: string;
}

export interface SendMessageData {
  content?: string;
  message_type?: 'text' | 'file' | 'image';
  file?: File;
}

export interface UpdateMessageData {
  content: string;
}

class MessageService {
  private getAuthHeaders() {
    const token = localStorage.getItem('token');
    return {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    };
  }

  private getAuthHeadersMultipart() {
    const token = localStorage.getItem('token');
    return {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'multipart/form-data'
      }
    };
  }

  // Obtenir les messages d'une collaboration
  async getMessages(collaborationId: number, page: number = 1, limit: number = 50): Promise<Message[]> {
    try {
      const response = await axios.get(
        `${API_URL}/messages/collaboration/${collaborationId}?page=${page}&limit=${limit}`,
        this.getAuthHeaders()
      );
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des messages:', error);
      throw error;
    }
  }

  // Envoyer un message
  async sendMessage(collaborationId: number, data: SendMessageData): Promise<Message> {
    try {
      const formData = new FormData();
      
      if (data.content) {
        formData.append('content', data.content);
      }
      
      if (data.message_type) {
        formData.append('message_type', data.message_type);
      }
      
      if (data.file) {
        formData.append('file', data.file);
      }

      const response = await axios.post(
        `${API_URL}/messages/collaboration/${collaborationId}`,
        formData,
        this.getAuthHeadersMultipart()
      );
      return response.data;
    } catch (error) {
      console.error('Erreur lors de l\'envoi du message:', error);
      throw error;
    }
  }

  // Modifier un message
  async updateMessage(messageId: number, data: UpdateMessageData): Promise<Message> {
    try {
      const response = await axios.put(
        `${API_URL}/messages/${messageId}`,
        data,
        this.getAuthHeaders()
      );
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la modification du message:', error);
      throw error;
    }
  }

  // Supprimer un message
  async deleteMessage(messageId: number): Promise<void> {
    try {
      await axios.delete(`${API_URL}/messages/${messageId}`, this.getAuthHeaders());
    } catch (error) {
      console.error('Erreur lors de la suppression du message:', error);
      throw error;
    }
  }

  // Marquer les messages comme lus
  async markMessagesAsRead(collaborationId: number): Promise<void> {
    try {
      await axios.post(
        `${API_URL}/messages/collaboration/${collaborationId}/read`,
        {},
        this.getAuthHeaders()
      );
    } catch (error) {
      console.error('Erreur lors du marquage des messages:', error);
      throw error;
    }
  }

  // Obtenir le nombre de messages non lus
  async getUnreadCount(collaborationId: number): Promise<number> {
    try {
      const response = await axios.get(
        `${API_URL}/messages/collaboration/${collaborationId}/unread-count`,
        this.getAuthHeaders()
      );
      return response.data.unread_count;
    } catch (error) {
      console.error('Erreur lors du comptage des messages non lus:', error);
      throw error;
    }
  }

  // Télécharger un fichier
  async downloadFile(fileUrl: string, fileName: string): Promise<void> {
    try {
      const response = await axios.get(`http://localhost:3000${fileUrl}`, {
        ...this.getAuthHeaders(),
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Erreur lors du téléchargement:', error);
      throw error;
    }
  }
}

const messageService = new MessageService();
export { MessageService };
export default messageService;