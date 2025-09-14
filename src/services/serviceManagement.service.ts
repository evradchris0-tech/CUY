import axios from 'axios';

const API_URL = 'http://192.168.1.123:3000/api/service-management';

export interface Direction {
  id: number;
  name: string;
  description?: string;
  created_at?: string;
  updated_at?: string;
  type: 'direction';
  users_count?: number;
  managers_count?: number;
  sous_directions?: SousDirection[];
  users?: User[];
}

export interface SousDirection {
  id: number;
  name: string;
  description?: string;
  direction_id: number;
  created_at?: string;
  updated_at?: string;
  type: 'sous_direction';
  users_count?: number;
  managers_count?: number;
  services?: Service[];
  users?: User[];
}

export interface Service {
  id: number;
  name: string;
  description?: string;
  sous_direction_id: number;
  created_at?: string;
  updated_at?: string;
  type: 'service';
  users_count?: number;
  managers_count?: number;
  users?: User[];
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  created_at?: string;
}

export interface HierarchicalService {
  id: number;
  name: string;
  description?: string;
  service_type: 'direction' | 'sous_direction' | 'service';
  parent_service_id?: number;
  direction_id?: number;
  sous_direction_id?: number;
  created_at?: string;
  updated_at?: string;
  users_count?: number;
  managers_count?: number;
}

export interface CreateDirectionData {
  name: string;
  description?: string;
}

export interface CreateSousDirectionData {
  name: string;
  description?: string;
  direction_id: number;
}

export interface CreateServiceData {
  name: string;
  description?: string;
  sous_direction_id: number;
}

export interface UpdateDirectionData {
  name?: string;
  description?: string;
}

export interface UpdateSousDirectionData {
  name?: string;
  description?: string;
}

export interface UpdateServiceData {
  name?: string;
  description?: string;
}

class ServiceManagementService {
  private getAuthHeader() {
    const token = localStorage.getItem('token');
    return { Authorization: `Bearer ${token}` };
  }

  // DIRECTIONS
  // Récupérer toutes les directions
  public async getAllDirections(): Promise<Direction[]> {
    try {
      const response = await axios.get(`${API_URL}/directions`, {
        headers: this.getAuthHeader()
      });
      return response.data.directions || [];
    } catch (error: any) {
      console.error('Erreur lors de la récupération des directions:', error);
      throw new Error(error.response?.data?.message || 'Erreur lors de la récupération des directions');
    }
  }

  // Récupérer une direction par ID
  public async getDirectionById(directionId: number): Promise<Direction> {
    try {
      const response = await axios.get(`${API_URL}/directions/${directionId}`, {
        headers: this.getAuthHeader()
      });
      return response.data.direction;
    } catch (error: any) {
      console.error('Erreur lors de la récupération de la direction:', error);
      throw new Error(error.response?.data?.message || 'Erreur lors de la récupération de la direction');
    }
  }

  // Créer une nouvelle direction
  public async createDirection(directionData: CreateDirectionData): Promise<Direction> {
    try {
      const response = await axios.post(`${API_URL}/directions`, directionData, {
        headers: this.getAuthHeader()
      });
      return response.data.direction;
    } catch (error: any) {
      console.error('Erreur lors de la création de la direction:', error);
      throw new Error(error.response?.data?.message || 'Erreur lors de la création de la direction');
    }
  }

  // Mettre à jour une direction
  public async updateDirection(directionId: number, directionData: UpdateDirectionData): Promise<Direction> {
    try {
      const response = await axios.put(`${API_URL}/directions/${directionId}`, directionData, {
        headers: this.getAuthHeader()
      });
      return response.data.direction;
    } catch (error: any) {
      console.error('Erreur lors de la mise à jour de la direction:', error);
      throw new Error(error.response?.data?.message || 'Erreur lors de la mise à jour de la direction');
    }
  }

  // SOUS-DIRECTIONS
  // Récupérer toutes les sous-directions
  public async getAllSousDirections(): Promise<SousDirection[]> {
    try {
      const response = await axios.get(`${API_URL}/sous-directions`, {
        headers: this.getAuthHeader()
      });
      return response.data.sousDirections || [];
    } catch (error: any) {
      console.error('Erreur lors de la récupération des sous-directions:', error);
      throw new Error(error.response?.data?.message || 'Erreur lors de la récupération des sous-directions');
    }
  }

  // Récupérer une sous-direction par ID
  public async getSousDirectionById(sousDirectionId: number): Promise<SousDirection> {
    try {
      const response = await axios.get(`${API_URL}/sous-directions/${sousDirectionId}`, {
        headers: this.getAuthHeader()
      });
      return response.data.sousDirection;
    } catch (error: any) {
      console.error('Erreur lors de la récupération de la sous-direction:', error);
      throw new Error(error.response?.data?.message || 'Erreur lors de la récupération de la sous-direction');
    }
  }

  // Créer une nouvelle sous-direction
  public async createSousDirection(sousDirectionData: CreateSousDirectionData): Promise<SousDirection> {
    try {
      const response = await axios.post(`${API_URL}/sous-directions`, sousDirectionData, {
        headers: this.getAuthHeader()
      });
      return response.data.sousDirection;
    } catch (error: any) {
      console.error('Erreur lors de la création de la sous-direction:', error);
      throw new Error(error.response?.data?.message || 'Erreur lors de la création de la sous-direction');
    }
  }

  // Mettre à jour une sous-direction
  public async updateSousDirection(sousDirectionId: number, sousDirectionData: UpdateSousDirectionData): Promise<SousDirection> {
    try {
      const response = await axios.put(`${API_URL}/sous-directions/${sousDirectionId}`, sousDirectionData, {
        headers: this.getAuthHeader()
      });
      return response.data.sousDirection;
    } catch (error: any) {
      console.error('Erreur lors de la mise à jour de la sous-direction:', error);
      throw new Error(error.response?.data?.message || 'Erreur lors de la mise à jour de la sous-direction');
    }
  }

  // SERVICES
  // Récupérer tous les services
  public async getAllServicesOnly(): Promise<Service[]> {
    try {
      const response = await axios.get(`${API_URL}/services`, {
        headers: this.getAuthHeader()
      });
      return response.data.services || [];
    } catch (error: any) {
      console.error('Erreur lors de la récupération des services:', error);
      throw new Error(error.response?.data?.message || 'Erreur lors de la récupération des services');
    }
  }

  // Récupérer un service par ID
  public async getServiceById(serviceId: number): Promise<Service> {
    try {
      const response = await axios.get(`${API_URL}/services/${serviceId}`, {
        headers: this.getAuthHeader()
      });
      return response.data.service;
    } catch (error: any) {
      console.error('Erreur lors de la récupération du service:', error);
      throw new Error(error.response?.data?.message || 'Erreur lors de la récupération du service');
    }
  }

  // Créer un nouveau service
  public async createService(serviceData: CreateServiceData): Promise<Service> {
    try {
      const response = await axios.post(`${API_URL}/services`, serviceData, {
        headers: this.getAuthHeader()
      });
      return response.data.service;
    } catch (error: any) {
      console.error('Erreur lors de la création du service:', error);
      throw new Error(error.response?.data?.message || 'Erreur lors de la création du service');
    }
  }

  // Mettre à jour un service
  public async updateService(serviceId: number, serviceData: UpdateServiceData): Promise<Service> {
    try {
      const response = await axios.put(`${API_URL}/services/${serviceId}`, serviceData, {
        headers: this.getAuthHeader()
      });
      return response.data.service;
    } catch (error: any) {
      console.error('Erreur lors de la mise à jour du service:', error);
      throw new Error(error.response?.data?.message || 'Erreur lors de la mise à jour du service');
    }
  }

  // SUPPRESSION (toutes les entités)
  // Supprimer une direction
  public async deleteDirection(directionId: number): Promise<void> {
    try {
      await axios.delete(`${API_URL}/directions/${directionId}`, {
        headers: this.getAuthHeader()
      });
    } catch (error: any) {
      console.error('Erreur lors de la suppression de la direction:', error);
      throw new Error(error.response?.data?.message || 'Erreur lors de la suppression de la direction');
    }
  }

  // Supprimer une sous-direction
  public async deleteSousDirection(sousDirectionId: number): Promise<void> {
    try {
      await axios.delete(`${API_URL}/sous-directions/${sousDirectionId}`, {
        headers: this.getAuthHeader()
      });
    } catch (error: any) {
      console.error('Erreur lors de la suppression de la sous-direction:', error);
      throw new Error(error.response?.data?.message || 'Erreur lors de la suppression de la sous-direction');
    }
  }

  // Supprimer un service
  public async deleteService(serviceId: number): Promise<void> {
    try {
      await axios.delete(`${API_URL}/services/${serviceId}`, {
        headers: this.getAuthHeader()
      });
    } catch (error: any) {
      console.error('Erreur lors de la suppression du service:', error);
      throw new Error(error.response?.data?.message || 'Erreur lors de la suppression du service');
    }
  }

  // Récupérer les sous-directions par direction
  public async getSousDirectionsByDirection(directionId: number): Promise<SousDirection[]> {
    try {
      const response = await axios.get(`${API_URL}/directions/${directionId}/sous-directions`, {
        headers: this.getAuthHeader()
      });
      return response.data.sousDirections || [];
    } catch (error: any) {
      console.error('Erreur lors de la récupération des sous-directions par direction:', error);
      throw new Error(error.response?.data?.message || 'Erreur lors de la récupération des sous-directions');
    }
  }

  // Récupérer les services par sous-direction
  public async getServicesBySousDirection(sousDirectionId: number): Promise<Service[]> {
    try {
      const response = await axios.get(`${API_URL}/sous-directions/${sousDirectionId}/services`, {
        headers: this.getAuthHeader()
      });
      return response.data.services || [];
    } catch (error: any) {
      console.error('Erreur lors de la récupération des services par sous-direction:', error);
      throw new Error(error.response?.data?.message || 'Erreur lors de la récupération des services');
    }
  }

  // Récupérer toutes les entités hiérarchiques (directions, sous-directions, services)
  public async getAllServices(): Promise<HierarchicalService[]> {
    try {
      const [directions, sousDirections, services] = await Promise.all([
        this.getAllDirections(),
        this.getAllSousDirections(),
        this.getAllServicesOnly()
      ]);

      const hierarchicalServices: HierarchicalService[] = [];

      // Ajouter les directions
      directions.forEach(direction => {
        hierarchicalServices.push({
          id: direction.id,
          name: direction.name,
          description: direction.description,
          service_type: 'direction',
          created_at: direction.created_at,
          updated_at: direction.updated_at,
          users_count: direction.users_count,
          managers_count: direction.managers_count
        });
      });

      // Ajouter les sous-directions
      sousDirections.forEach(sousDirection => {
        hierarchicalServices.push({
          id: sousDirection.id,
          name: sousDirection.name,
          description: sousDirection.description,
          service_type: 'sous_direction',
          direction_id: sousDirection.direction_id,
          created_at: sousDirection.created_at,
          updated_at: sousDirection.updated_at,
          users_count: sousDirection.users_count,
          managers_count: sousDirection.managers_count
        });
      });

      // Ajouter les services
      services.forEach(service => {
        hierarchicalServices.push({
          id: service.id,
          name: service.name,
          description: service.description,
          service_type: 'service',
          sous_direction_id: service.sous_direction_id,
          created_at: service.created_at,
          updated_at: service.updated_at,
          users_count: service.users_count,
          managers_count: service.managers_count
        });
      });

      return hierarchicalServices;
    } catch (error: any) {
      console.error('Erreur lors de la récupération de la hiérarchie des services:', error);
      throw new Error(error.response?.data?.message || 'Erreur lors de la récupération de la hiérarchie des services');
    }
  }

  // Récupérer les sous-services (alias pour getServicesBySousDirection)
  public async getSubServices(sousDirectionId: number): Promise<HierarchicalService[]> {
    try {
      const services = await this.getServicesBySousDirection(sousDirectionId);
      return services.map(service => ({
        id: service.id,
        name: service.name,
        description: service.description,
        service_type: 'service' as const,
        sous_direction_id: service.sous_direction_id,
        created_at: service.created_at,
        updated_at: service.updated_at,
        users_count: service.users_count,
        managers_count: service.managers_count
      }));
    } catch (error: any) {
      console.error('Erreur lors de la récupération des sous-services:', error);
      throw new Error(error.response?.data?.message || 'Erreur lors de la récupération des sous-services');
    }
  }
}

export const serviceManagementService = new ServiceManagementService();
export default serviceManagementService;