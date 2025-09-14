import axios from 'axios';

const API_URL = 'http://192.168.1.123:3000/api/auth';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  nom: string;
  prenom: string;
  direction_id?: number;
  sous_direction_id?: number;
  service_id?: number;
}

export interface UserProfile {
  id: number;
  email: string;
  name: string;
  role: string;
  direction_id?: number;
  direction_name?: string;
  sous_direction_id?: number;
  sous_direction_name?: string;
  service_id?: number;
  service_name?: string;
  avatar?: string;
  created_at?: string;
}

class AuthService {
  private token: string | null = null;
  private userRole: string | null = null;

  constructor() {
    // Récupérer le token et le rôle du localStorage lors de l'initialisation
    this.token = localStorage.getItem('token');
    this.userRole = localStorage.getItem('userRole');
  }

  private setToken(token: string, role: string) {
    this.token = token;
    this.userRole = role;
    localStorage.setItem('token', token);
    localStorage.setItem('userRole', role);
  }

  private clearToken() {
    this.token = null;
    this.userRole = null;
    localStorage.removeItem('token');
    localStorage.removeItem('userRole');
  }

  public isAuthenticated(): boolean {
    return !!this.token;
  }

  public getToken(): string | null {
    return this.token;
  }

  public getUserRole(): string | null {
    return this.userRole;
  }

  // Méthodes utilitaires pour les rôles hiérarchiques
  public isSuperAdmin(): boolean {
    return this.userRole === 'superadmin';
  }

  public isDirecteur(): boolean {
    return this.userRole === 'directeur';
  }

  public isSousDirecteur(): boolean {
    return this.userRole === 'sous_directeur';
  }

  public isChefService(): boolean {
    return this.userRole === 'chef_service';
  }

  public isCadre(): boolean {
    return this.userRole === 'cadre';
  }

  public canManageUsers(): boolean {
    return this.userRole === 'superadmin' || this.userRole === 'directeur' || this.userRole === 'sous_directeur' || this.userRole === 'chef_service';
  }

  public canManageServices(): boolean {
    return this.userRole === 'superadmin' || this.userRole === 'directeur';
  }

  public canAccessAdminPanel(): boolean {
    return this.userRole === 'superadmin' || this.userRole === 'directeur' || this.userRole === 'sous_directeur' || this.userRole === 'chef_service';
  }

  public hasRole(role: string): boolean {
    return this.userRole === role;
  }

  public hasAnyRole(roles: string[]): boolean {
    return roles.includes(this.userRole || '');
  }

  public async login(credentials: LoginCredentials): Promise<string> {
    try {
      const response = await axios.post(`${API_URL}/login`, credentials);
      const { token, user } = response.data;
      this.setToken(token, user.role);
      return user.role;
    } catch (error) {
      throw new Error('Échec de la connexion');
    }
  }

  public async register(data: RegisterData): Promise<string> {
    try {
      const response = await axios.post(`${API_URL}/register`, data);
      const { token, role } = response.data;
      this.setToken(token, role);
      return role;
    } catch (error) {
      throw new Error('Échec de l\'inscription');
    }
  }

  public async getProfile(): Promise<UserProfile> {
    try {
      const response = await axios.get(`${API_URL}/profile`, {
        headers: { Authorization: `Bearer ${this.token}` }
      });
      return response.data.user;
    } catch (error) {
      throw new Error('Échec de la récupération du profil');
    }
  }

  public async updateProfile(data: Partial<UserProfile>): Promise<UserProfile> {
    try {
      const response = await axios.put(`${API_URL}/profile`, data, {
        headers: { Authorization: `Bearer ${this.token}` }
      });
      return response.data;
    } catch (error) {
      throw new Error('Échec de la mise à jour du profil');
    }
  }

  public async verifyToken(): Promise<boolean> {
    if (!this.token) return false;
    try {
      await axios.get(`${API_URL}/verify`, {
        headers: { Authorization: `Bearer ${this.token}` }
      });
      return true;
    } catch (error) {
      this.clearToken();
      return false;
    }
  }

  public logout(): void {
    this.clearToken();
  }
}

// Export une instance unique du service
export const authService = new AuthService();