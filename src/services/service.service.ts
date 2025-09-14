import axios from 'axios';

const API_URL = 'http://192.168.1.123:3000/api/services';

export interface Service {
  id: number;
  nom: string;
  description?: string;
  responsable_id?: number;
  direction_id?: number;
  direction_name?: string;
  sous_direction_id?: number;
  sous_direction_name?: string;
}

class ServiceService {
  private getAuthHeader() {
    const token = localStorage.getItem('token');
    return { Authorization: `Bearer ${token}` };
  }

  public async getAllServices(): Promise<Service[]> {
    try {
      console.log('Tentative de récupération des services depuis:', API_URL);
      console.log('Headers d\'authentification:', this.getAuthHeader());
      
      const response = await axios.get(`${API_URL}`, {
        headers: this.getAuthHeader()
      });
      
      console.log('Réponse du serveur pour les services:', response.status, response.statusText);
      console.log('Données reçues:', response.data);
      
      if (!response.data) {
        console.error('Format de données invalide reçu du serveur:', response.data);
        return [];
      }
      
      // Extraire le tableau de services de la réponse
      const servicesData = response.data.services || [];
      
      if (!Array.isArray(servicesData)) {
        console.error('Format de données invalide reçu du serveur, services n\'est pas un tableau:', servicesData);
        return [];
      }
      
      // Mapper les champs du backend vers l'interface frontend
      return servicesData.map(service => ({
        id: service.id,
        nom: service.name,
        description: service.description,
        responsable_id: service.responsable_id,
        direction_id: service.direction_id,
        direction_name: service.direction_name,
        sous_direction_id: service.sous_direction_id,
        sous_direction_name: service.sous_direction_name
      }));
    } catch (error: any) {
      if (axios.isAxiosError(error)) {
        console.error('Erreur Axios lors de la récupération des services:', {
          message: error.message,
          status: error.response?.status,
          statusText: error.response?.statusText,
          data: error.response?.data
        });
      } else {
        console.error('Erreur non-Axios lors de la récupération des services:', error);
      }
      return [];
    }
  }

  public async getServiceById(id: number): Promise<Service | null> {
    try {
      const response = await axios.get(`${API_URL}/${id}`, {
        headers: this.getAuthHeader()
      });
      
      if (!response.data || !response.data.service) {
        console.error('Format de données invalide reçu du serveur:', response.data);
        return null;
      }
      
      const serviceData = response.data.service;
      
      // Mapper les champs du backend vers l'interface frontend
      return {
        id: serviceData.id,
        nom: serviceData.name,
        description: serviceData.description,
        responsable_id: serviceData.responsable_id,
        direction_id: serviceData.direction_id,
        direction_name: serviceData.direction_name,
        sous_direction_id: serviceData.sous_direction_id,
        sous_direction_name: serviceData.sous_direction_name
      };
    } catch (error) {
      console.error(`Erreur lors de la récupération du service ${id}:`, error);
      return null;
    }
  }
}

export const serviceService = new ServiceService();