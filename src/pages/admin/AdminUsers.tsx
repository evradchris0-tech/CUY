
import React, { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  PlusCircle, 
  Search, 
  Edit, 
  Trash, 
  UserX,
  CheckCircle,
  XCircle,
  Filter,
  Loader2
} from 'lucide-react';
import { serviceService, Service } from '@/services/service.service';
import { userService, User, CreateUserData, UpdateUserData } from '@/services/user.service';
import { serviceManagementService, HierarchicalService } from '@/services/serviceManagement.service';
import { authService } from '@/services/auth.service';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from '@/components/ui/label';

const AdminUsers = () => {
  const [searchValue, setSearchValue] = useState('');
  const [showAddUserDialog, setShowAddUserDialog] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [services, setServices] = useState<HierarchicalService[]>([]);
  const [subServices, setSubServices] = useState<HierarchicalService[]>([]);
  const [isLoadingServices, setIsLoadingServices] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<CreateUserData>({
    name: '',
    email: '',
    password: '',
    role: 'user',
    service_id: undefined,
    sous_direction_id: undefined,
    avatar: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const filteredUsers = users.filter(user => 
    user.name.toLowerCase().includes(searchValue.toLowerCase()) || 
    user.email.toLowerCase().includes(searchValue.toLowerCase()) ||
    (user.role && user.role.toLowerCase().includes(searchValue.toLowerCase()))
  );

  const handleAddUser = () => {
    setEditingUser(null);
    setFormData({
      name: '',
      email: '',
      password: '',
      role: 'user',
      service_id: undefined,
      sous_direction_id: undefined,
      avatar: ''
    });
    setSubServices([]);
    setShowAddUserDialog(true);
  };

  const handleEditUser = (user: User) => {
    setEditingUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      password: '', // Le mot de passe n'est pas inclus lors de l'édition
      role: user.role,
      service_id: user.service_id,
      sous_direction_id: user.sous_direction_id,
      avatar: user.avatar || ''
    });
    setShowAddUserDialog(true);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name: string, value: string) => {
    if (name === 'service_id') {
      setFormData(prev => ({ ...prev, [name]: value ? parseInt(value) : undefined }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      if (editingUser) {
        // Mise à jour d'un utilisateur existant
        const updateData: UpdateUserData = {
          name: formData.name,
          email: formData.email,
          role: formData.role,
          // Assigner correctement selon le rôle
          direction_id: formData.role === 'directeur' ? formData.service_id : 
                       formData.role === 'sous_directeur' ? await getDirectionIdFromSousDirection(formData.service_id) : 
                       (formData.role === 'chef_service' || formData.role === 'user') ? await getDirectionIdFromService(formData.service_id) : undefined,
          sous_direction_id: formData.role === 'sous_directeur' ? formData.service_id : 
                            (formData.role === 'chef_service' || formData.role === 'user') ? await getSousDirectionIdFromService(formData.service_id) : undefined,
          service_id: (formData.role === 'chef_service' || formData.role === 'user') ? formData.service_id : undefined,
          avatar: formData.avatar
        };
        
        console.log('DEBUG FRONTEND - Updating user:', {
          editingUserId: editingUser.id,
          updateData,
          originalFormData: formData
        });
        
        await userService.updateUser(editingUser.id, updateData);
      } else {
        // Création d'un nouvel utilisateur - Récupérer l'utilisateur actuel pour managed_by
        let currentUserId = null;
        try {
          const currentUser = await authService.getProfile();
          currentUserId = currentUser.id;
          console.log('DEBUG FRONTEND - Current user for managed_by:', currentUser);
        } catch (error) {
          console.error('Erreur lors de la récupération du profil utilisateur:', error);
        }
        
        // Assigner correctement selon le rôle
        const createData: CreateUserData = {
          ...formData,
          direction_id: formData.role === 'directeur' ? formData.service_id : 
                       formData.role === 'sous_directeur' ? await getDirectionIdFromSousDirection(formData.service_id) : 
                       (formData.role === 'chef_service' || formData.role === 'user') ? await getDirectionIdFromService(formData.service_id) : undefined,
          sous_direction_id: formData.role === 'sous_directeur' ? formData.service_id : 
                            (formData.role === 'chef_service' || formData.role === 'user') ? await getSousDirectionIdFromService(formData.service_id) : undefined,
          service_id: (formData.role === 'chef_service' || formData.role === 'user') ? formData.service_id : undefined,
          managed_by: currentUserId // Ajouter managed_by côté frontend
        };
        
        console.log('DEBUG FRONTEND - Creating user with managed_by:', {
          targetRole: formData.role,
          originalFormData: formData,
          finalCreateData: createData,
          hierarchyInheritance: {
            direction_id: createData.direction_id,
            sous_direction_id: createData.sous_direction_id,
            service_id: createData.service_id,
            managed_by: createData.managed_by
          },
          currentUserId: currentUserId
        });
        
        await userService.createUser(createData);
      }
      
      // Rafraîchir la liste des utilisateurs
      fetchUsers();
      setShowAddUserDialog(false);
    } catch (error: any) {
      console.error('Erreur lors de la soumission du formulaire:', error);
      console.log('DEBUG FRONTEND - Error details:', {
        errorMessage: error.response?.data?.message,
        errorStatus: error.response?.status,
        errorData: error.response?.data,
        formData: formData
      });
      setError(error.response?.data?.message || 'Une erreur est survenue lors de l\'opération');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Fonction pour récupérer l'ID de la direction à partir d'une sous-direction
  const getDirectionIdFromSousDirection = async (sousDirectionId?: number): Promise<number | undefined> => {
    if (!sousDirectionId) return undefined;
    
    try {
      const sousDirection = services.find(s => s.id === sousDirectionId && s.service_type === 'sous_direction');
      if (sousDirection && sousDirection.direction_id) {
        return sousDirection.direction_id;
      }
      
      // Si pas trouvé dans le cache, faire un appel API
      const allServices = await serviceManagementService.getAllServices();
      const foundSousDirection = allServices.find(s => s.id === sousDirectionId && s.service_type === 'sous_direction');
      return foundSousDirection?.direction_id;
    } catch (error) {
      console.error('Erreur lors de la récupération de la direction:', error);
      return undefined;
    }
  };

  // Fonction pour récupérer l'ID de la sous-direction à partir d'un service
  const getSousDirectionIdFromService = async (serviceId?: number): Promise<number | undefined> => {
    if (!serviceId) return undefined;
    
    try {
      const service = services.find(s => s.id === serviceId && s.service_type === 'service');
      if (service && service.sous_direction_id) {
        return service.sous_direction_id;
      }
      
      // Si pas trouvé dans le cache, faire un appel API
      const allServices = await serviceManagementService.getAllServices();
      const foundService = allServices.find(s => s.id === serviceId && s.service_type === 'service');
      return foundService?.sous_direction_id;
    } catch (error) {
      console.error('Erreur lors de la récupération de la sous-direction:', error);
      return undefined;
    }
  };

  // Fonction pour récupérer l'ID de la direction à partir d'un service
  const getDirectionIdFromService = async (serviceId?: number): Promise<number | undefined> => {
    if (!serviceId) return undefined;
    
    try {
      // D'abord récupérer la sous-direction du service
      const sousDirectionId = await getSousDirectionIdFromService(serviceId);
      if (!sousDirectionId) return undefined;
      
      // Ensuite récupérer la direction de la sous-direction
      return await getDirectionIdFromSousDirection(sousDirectionId);
    } catch (error) {
      console.error('Erreur lors de la récupération de la direction depuis le service:', error);
      return undefined;
    }
  };

  const handleDeleteUser = async (userId: number) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur ?')) {
      try {
        await userService.deleteUser(userId);
        // Rafraîchir la liste des utilisateurs
        fetchUsers();
      } catch (error) {
        console.error('Erreur lors de la suppression de l\'utilisateur:', error);
        alert('Erreur lors de la suppression de l\'utilisateur');
      }
    }
  };

  // Charger les utilisateurs depuis l'API
  const fetchUsers = async () => {
    setIsLoadingUsers(true);
    setError(null);
    try {
      const usersData = await userService.getAllUsers();
      setUsers(usersData);
    } catch (error: any) {
      console.error('Erreur lors du chargement des utilisateurs:', error);
      setError('Erreur lors du chargement des utilisateurs');
    } finally {
      setIsLoadingUsers(false);
    }
  };

  // Charger les services depuis l'API
  const fetchServices = async () => {
    setIsLoadingServices(true);
    try {
      const servicesData = await serviceManagementService.getAllServices();
      setServices(servicesData);
    } catch (error) {
      console.error('Erreur lors du chargement des services:', error);
    } finally {
      setIsLoadingServices(false);
    }
  };

  const fetchSubServices = async (serviceId: number) => {
    try {
      const subServicesData = await serviceManagementService.getSubServices(serviceId);
      setSubServices(subServicesData);
    } catch (error: any) {
      console.error('Erreur lors du chargement des sous-services:', error);
    }
  };

  // Charger les données au chargement du composant
  useEffect(() => {
    fetchUsers();
    fetchServices();
  }, []);

  return (
    <AdminLayout title="Gestion des Utilisateurs">
      <div className="mb-6 flex flex-col md:flex-row gap-4 md:items-center md:justify-between">
        <div className="relative w-full md:w-64">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
          <Input
            type="text"
            placeholder="Rechercher un utilisateur..."
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            className="pl-10 pr-4"
          />
        </div>
        <div className="flex items-center gap-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2">
                <Filter size={16} />
                Filtrer
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuItem onClick={() => setSearchValue('')}>
                Tous les utilisateurs
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSearchValue('Employé')}>
                Employés uniquement
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSearchValue('Manager')}>
                Managers uniquement
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSearchValue('Administrateur')}>
                Administrateurs uniquement
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSearchValue('Actif')}>
                Utilisateurs actifs
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSearchValue('Inactif')}>
                Utilisateurs inactifs
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          
          <Button onClick={handleAddUser} className="gap-2">
            <PlusCircle size={16} />
            Ajouter un utilisateur
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Liste des utilisateurs ({filteredUsers.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {error && (
            <div className="bg-red-50 text-red-800 p-3 rounded-md mb-4">
              {error}
            </div>
          )}
          
          {isLoadingUsers ? (
            <div className="flex justify-center items-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-gray-500" />
              <span className="ml-2 text-gray-500">Chargement des utilisateurs...</span>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[80px]">ID</TableHead>
                  <TableHead>Nom & prénom</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Rôle</TableHead>
                  <TableHead>Service</TableHead>
                  <TableHead>Date d'inscription</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                      Aucun utilisateur trouvé
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredUsers.map((user, index) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">{index + 1}</TableCell>
                      <TableCell>{user.name}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          user.role === 'admin' ? 'bg-purple-100 text-purple-800' : 
                          user.role === 'manager' ? 'bg-blue-100 text-blue-800' : 
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {user.role === 'admin' ? 'Administrateur' : 
                           user.role === 'manager' ? 'Manager' : 'Employé'}
                        </span>
                      </TableCell>
                      <TableCell>
                        {user.role === 'directeur' && user.direction_name ? user.direction_name :
                         user.role === 'sous_directeur' && user.sous_direction_name ? user.sous_direction_name :
                         user.service_name || '-'}
                      </TableCell>
                      <TableCell>{new Date(user.created_at || '').toLocaleDateString('fr-FR')}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => handleEditUser(user)}
                          >
                            <Edit size={16} />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon"
                            className="text-red-500"
                            onClick={() => handleDeleteUser(user.id)}
                          >
                            <Trash size={16} />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Add/Edit User Dialog */}
      <Dialog open={showAddUserDialog} onOpenChange={setShowAddUserDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{editingUser ? 'Modifier un utilisateur' : 'Ajouter un utilisateur'}</DialogTitle>
            <DialogDescription>
              {editingUser 
                ? 'Modifiez les informations de l\'utilisateur ci-dessous.' 
                : 'Remplissez le formulaire pour créer un nouvel utilisateur.'}
            </DialogDescription>
          </DialogHeader>
          <form className="grid gap-4 py-4" onSubmit={handleSubmit}>
            {error && (
              <div className="bg-red-50 text-red-800 p-3 rounded-md mb-2">
                {error}
              </div>
            )}
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">Nom complet</Label>
              <Input
                id="name"
                name="name"
                placeholder="Nom et prénom"
                className="col-span-3"
                value={formData.name}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="email" className="text-right">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="email@cuy.com"
                className="col-span-3"
                value={formData.email}
                onChange={handleInputChange}
                required
              />
            </div>
            {!editingUser && (
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="password" className="text-right">Mot de passe</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="••••••••"
                  className="col-span-3"
                  value={formData.password}
                  onChange={handleInputChange}
                  required
                />
              </div>
            )}
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="role" className="text-right">Rôle</Label>
              <Select 
                value={formData.role} 
                onValueChange={(value) => {
                  handleSelectChange('role', value);
                  setFormData(prev => ({
                    ...prev,
                    role: value,
                    service_id: undefined
                  }));
                  setSubServices([]);
                }}
              >
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Sélectionner un rôle" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="directeur">Directeur</SelectItem>
                  <SelectItem value="sous_directeur">Sous-directeur</SelectItem>
                  <SelectItem value="chef_service">Chef de service</SelectItem>
                  <SelectItem value="user">Cadre</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="service_id" className="text-right">
                {formData.role === 'directeur' ? 'Direction' : 
                 formData.role === 'sous_directeur' ? 'Sous-direction' : 
                 'Service'}
              </Label>
              <Select 
                value={formData.service_id?.toString() || ''} 
                onValueChange={(value) => {
                  handleSelectChange('service_id', value);
                  const serviceId = value ? parseInt(value) : undefined;
                  
                  // Charger les sous-services si nécessaire
                  if (serviceId && (formData.role === 'chef_service' || formData.role === 'user')) {
                    fetchSubServices(serviceId);
                  } else {
                    setSubServices([]);
                  }
                }}
              >
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder={
                    formData.role === 'directeur' ? 'Sélectionner une direction' : 
                    formData.role === 'sous_directeur' ? 'Sélectionner une sous-direction' : 
                    'Sélectionner un service'
                  } />
                </SelectTrigger>
                <SelectContent>
                  {isLoadingServices ? (
                    <SelectItem value="loading" disabled>Chargement des services...</SelectItem>
                  ) : services.length > 0 ? (
                    services
                      .filter(s => {
                        // Filtrer selon le rôle
                        if (formData.role === 'directeur') {
                          return s.service_type === 'direction'; // Directions
                        } else if (formData.role === 'sous_directeur') {
                          return s.service_type === 'sous_direction'; // Sous-directions
                        } else {
                          return s.service_type === 'service'; // Services pour chef_service et user
                        }
                      })
                      .map((service) => (
                      <SelectItem key={service.id} value={service.id.toString()}>
                        {service.name}
                      </SelectItem>
                    ))
                  ) : (
                    <SelectItem value="no-services" disabled>Aucun service disponible</SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>
            {(formData.role === 'chef_service' || formData.role === 'user') && subServices.length > 0 && (
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="sous_direction_id" className="text-right">Sous-service (optionnel)</Label>
                <Select 
                  value={formData.sous_direction_id?.toString() || ''} 
                  onValueChange={(value) => {
                    const subServiceId = value && value !== 'none' ? parseInt(value) : undefined;
                    setFormData(prev => ({ ...prev, sous_direction_id: subServiceId }));
                  }}
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Sélectionner un sous-service" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Aucun sous-service</SelectItem>
                    {subServices.map((subService) => (
                      <SelectItem key={subService.id} value={subService.id.toString()}>
                        {subService.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="avatar" className="text-right">Avatar (URL)</Label>
              <Input
                id="avatar"
                name="avatar"
                type="text"
                placeholder="URL de l'avatar (optionnel)"
                className="col-span-3"
                value={formData.avatar || ''}
                onChange={handleInputChange}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowAddUserDialog(false)} disabled={isSubmitting}>
                Annuler
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {editingUser ? 'Mise à jour...' : 'Création...'}
                  </>
                ) : (
                  editingUser ? 'Mettre à jour' : 'Créer le compte'
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default AdminUsers;
