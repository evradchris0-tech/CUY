import React, { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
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
import { Badge } from '@/components/ui/badge';
import {
  PlusCircle,
  Users,
  User,
  Edit,
  Trash,
  MoreVertical,
  ChevronRight,
  ChevronDown,
  Loader2,
  Search,
  Crown,
  Shield,
  UserCheck,
  Building2,
  Building,
  MapPin
} from 'lucide-react';
import {
  userManagementService,
  type UserHierarchy,
  HierarchicalUser,
  CreateHierarchicalUserData,
  UpdateUserRoleData
} from '@/services/userManagement.service';
import {
  serviceManagementService,
  type Direction,
  type SousDirection,
  type Service
} from '@/services/serviceManagement.service';
import { authService } from '@/services/auth.service';
import { toast } from '@/hooks/use-toast';

interface UserTreeNodeProps {
  user: UserHierarchy;
  level: number;
  onEdit: (user: UserHierarchy) => void;
  onDelete: (userId: number) => void;
  onAddSubordinate: (managerId: number) => void;
  onDirectionClick: (directionName: string) => void;
  onSousDirectionClick: (sousDirectionName: string) => void;
  onServiceClick: (serviceName: string) => void;
}

const getRoleIcon = (role: string) => {
  switch (role) {
    case 'superadmin':
      return <Crown className="h-4 w-4 text-yellow-500" />;
    case 'admin':
      return <Shield className="h-4 w-4 text-red-500" />;
    case 'manager':
      return <UserCheck className="h-4 w-4 text-blue-500" />;
    default:
      return <User className="h-4 w-4 text-gray-500" />;
  }
};

const getRoleBadgeVariant = (role: string) => {
  switch (role) {
    case 'superadmin':
      return 'default';
    case 'admin':
      return 'destructive';
    case 'manager':
      return 'secondary';
    default:
      return 'outline';
  }
};

const UserTreeNode: React.FC<UserTreeNodeProps> = ({
  user,
  level,
  onEdit,
  onDelete,
  onAddSubordinate,
  onDirectionClick,
  onSousDirectionClick,
  onServiceClick
}) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const hasSubordinates = user.subordinates && user.subordinates.length > 0;

  return (
    <div className={`ml-${level * 4}`}>
      <Card className="mb-2">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {hasSubordinates && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsExpanded(!isExpanded)}
                >
                  {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                </Button>
              )}
              {!hasSubordinates && <div className="w-8" />}
              
              <Avatar className="h-10 w-10">
                <AvatarImage src={`/api/placeholder/40/40`} />
                <AvatarFallback>
                  {user.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                </AvatarFallback>
              </Avatar>
              
              <div>
                <div className="flex items-center space-x-2">
                  <h3 className="font-semibold">{user.name}</h3>
                  {getRoleIcon(user.role || 'user')}
                </div>
                <p className="text-sm text-muted-foreground">{user.email}</p>
                <div className="flex space-x-2 mt-1">
                  <Badge variant={getRoleBadgeVariant(user.role || 'user')}>
                    {user.role ? (user.role.charAt(0).toUpperCase() + user.role.slice(1)) : 'User'}
                  </Badge>
                  {user.direction_name && (
                    <Badge 
                      variant="outline" 
                      className="cursor-pointer hover:bg-blue-50 hover:border-blue-300 transition-colors"
                      onClick={() => onDirectionClick(user.direction_name || '')}
                    >
                      <Building className="h-3 w-3 mr-1" />
                      {user.direction_name}
                    </Badge>
                  )}
                  {user.sous_direction_name && (
                    <Badge 
                      variant="outline" 
                      className="cursor-pointer hover:bg-green-50 hover:border-green-300 transition-colors"
                      onClick={() => onSousDirectionClick(user.sous_direction_name || '')}
                    >
                      <MapPin className="h-3 w-3 mr-1" />
                      {user.sous_direction_name}
                    </Badge>
                  )}
                  {user.service_name && (
                    <Badge 
                      variant="outline" 
                      className="cursor-pointer hover:bg-purple-50 hover:border-purple-300 transition-colors"
                      onClick={() => onServiceClick(user.service_name || '')}
                    >
                      <Building2 className="h-3 w-3 mr-1" />
                      {user.service_name}
                    </Badge>
                  )}
                </div>
                <div className="flex space-x-4 mt-1 text-xs text-muted-foreground">
                  <span>{user.tasks_count} tâches</span>
                  <span>{user.demandes_count} demandes</span>
                  {hasSubordinates && (
                    <span>{user.subordinates.length} subordonnés</span>
                  )}
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              {(user.role === 'admin' || user.role === 'manager') && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onAddSubordinate(user.id)}
                >
                  <PlusCircle className="h-4 w-4 mr-1" />
                  Ajouter
                </Button>
              )}
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onClick={() => onEdit(user)}>
                    <Edit className="h-4 w-4 mr-2" />
                    Modifier
                  </DropdownMenuItem>
                  {user.role !== 'superadmin' && (
                    <DropdownMenuItem 
                      onClick={() => onDelete(user.id)}
                      className="text-red-600"
                    >
                      <Trash className="h-4 w-4 mr-2" />
                      Supprimer
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {hasSubordinates && isExpanded && (
        <div className="ml-6">
          {user.subordinates.map((subordinate) => (
            <UserTreeNode
              key={subordinate.id}
              user={subordinate}
              level={level + 1}
              onEdit={onEdit}
              onDelete={onDelete}
              onAddSubordinate={onAddSubordinate}
              onDirectionClick={onDirectionClick}
              onSousDirectionClick={onSousDirectionClick}
              onServiceClick={onServiceClick}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const UserHierarchy = () => {
  const [hierarchy, setHierarchy] = useState<UserHierarchy[]>([]);
  const [directions, setDirections] = useState<Direction[]>([]);
  const [sousDirections, setSousDirections] = useState<SousDirection[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDialog, setShowDialog] = useState(false);
  const [showRoleDialog, setShowRoleDialog] = useState(false);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [selectedDetails, setSelectedDetails] = useState<any>(null);
  const [editingUser, setEditingUser] = useState<UserHierarchy | null>(null);
  const [managerId, setManagerId] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDirection, setSelectedDirection] = useState<string>('');
  const [selectedSousDirection, setSelectedSousDirection] = useState<string>('');
  const [selectedService, setSelectedService] = useState<string>('');
  
  const [formData, setFormData] = useState<CreateHierarchicalUserData>({
    name: '',
    email: '',
    password: '',
    role: 'user'
  });
  
  const [roleData, setRoleData] = useState<UpdateUserRoleData>({
    role: 'user'
  });

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (formData.direction_id) {
      fetchSousDirections(formData.direction_id);
    } else {
      setSousDirections([]);
      setServices([]);
    }
  }, [formData.direction_id]);

  useEffect(() => {
    if (formData.sous_direction_id) {
      fetchServices(formData.sous_direction_id);
    } else {
      setServices([]);
    }
  }, [formData.sous_direction_id]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [hierarchyData, directionsData] = await Promise.all([
        userManagementService.getUsersHierarchy(),
        serviceManagementService.getAllDirections()
      ]);
      setHierarchy(hierarchyData);
      setDirections(directionsData);
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.message || "Erreur lors du chargement des données",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchSousDirections = async (directionId: number) => {
    try {
      const sousDirectionsData = await serviceManagementService.getSousDirectionsByDirection(directionId);
      setSousDirections(sousDirectionsData);
    } catch (error: any) {
      console.error('Erreur lors du chargement des sous-directions:', error);
    }
  };

  const fetchServices = async (sousDirectionId: number) => {
    try {
      const servicesData = await serviceManagementService.getServicesBySousDirection(sousDirectionId);
      setServices(servicesData);
    } catch (error: any) {
      console.error('Erreur lors du chargement des services:', error);
    }
  };

  const handleAddUser = () => {
    setEditingUser(null);
    setManagerId(null);
    setFormData({
      name: '',
      email: '',
      password: '',
      role: 'user'
    });
    setShowDialog(true);
  };

  const handleAddSubordinate = (managerId: number) => {
    setEditingUser(null);
    setManagerId(managerId);
    setFormData({
      name: '',
      email: '',
      password: '',
      role: 'user',
      manager_id: managerId
    });
    setShowDialog(true);
  };

  const handleEditUser = (user: UserHierarchy) => {
    setEditingUser(user);
    setRoleData({
      role: user.role as any,
      direction_id: user.direction_id,
      sous_direction_id: user.sous_direction_id,
      service_id: user.service_id
    });
    setShowRoleDialog(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Récupérer l'utilisateur connecté
      const currentUser = await authService.getProfile();
      
      // Ajouter l'ID de l'utilisateur connecté comme managed_by
      const createData = {
        ...formData,
        managed_by: currentUser.id
      };
      
      console.log('DEBUG FRONTEND - Creating user with managed_by:', {
        formData,
        currentUserId: currentUser.id,
        finalCreateData: createData
      });
      
      await userManagementService.createUser(createData);
      toast({
        title: "Succès",
        description: "Utilisateur créé avec succès"
      });
      setShowDialog(false);
      fetchData();
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.message || "Erreur lors de la création",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRoleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    
    setIsSubmitting(true);

    try {
      await userManagementService.updateUserRole(editingUser.id, roleData);
      toast({
        title: "Succès",
        description: "Rôle mis à jour avec succès"
      });
      setShowRoleDialog(false);
      fetchData();
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.message || "Erreur lors de la mise à jour",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteUser = async (userId: number) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur ?')) {
      return;
    }

    try {
      await userManagementService.deleteUser(userId);
      toast({
        title: "Succès",
        description: "Utilisateur supprimé avec succès"
      });
      fetchData();
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.message || "Erreur lors de la suppression",
        variant: "destructive"
      });
    }
  };

  const handleDirectionClick = async (directionName: string) => {
    setSelectedDetails({
      name: directionName,
      type: 'direction',
      description: 'Informations détaillées de la direction',
      users_count: hierarchy.filter(u => u.direction_name === directionName).length,
      managers_count: hierarchy.filter(u => u.direction_name === directionName && (u.role === 'manager' || u.role === 'admin')).length
    });
    setShowDetailsDialog(true);
  };

  const handleSousDirectionClick = async (sousDirectionName: string) => {
    setSelectedDetails({
      name: sousDirectionName,
      type: 'sous-direction',
      description: 'Informations détaillées de la sous-direction',
      users_count: hierarchy.filter(u => u.sous_direction_name === sousDirectionName).length,
      managers_count: hierarchy.filter(u => u.sous_direction_name === sousDirectionName && (u.role === 'manager' || u.role === 'admin')).length
    });
    setShowDetailsDialog(true);
  };

  const handleServiceClick = async (serviceName: string) => {
    setSelectedDetails({
      name: serviceName,
      type: 'service',
      description: 'Informations détaillées du service',
      users_count: hierarchy.filter(u => u.service_name === serviceName).length,
      managers_count: hierarchy.filter(u => u.service_name === serviceName && (u.role === 'manager' || u.role === 'admin')).length
    });
    setShowDetailsDialog(true);
  };

  const filteredHierarchy = hierarchy.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDirection = !selectedDirection || selectedDirection === 'all' || user.direction_name === selectedDirection;
    const matchesSousDirection = !selectedSousDirection || selectedSousDirection === 'all' || user.sous_direction_name === selectedSousDirection;
    const matchesService = !selectedService || selectedService === 'all' || user.service_name === selectedService;
    return matchesSearch && matchesDirection && matchesSousDirection && matchesService;
  });

  // Get unique values for filters
  const uniqueDirections = [...new Set(hierarchy.map(u => u.direction_name).filter(Boolean))];
  const uniqueSousDirections = [...new Set(hierarchy.map(u => u.sous_direction_name).filter(Boolean))];
  const uniqueServices = [...new Set(hierarchy.map(u => u.service_name).filter(Boolean))];

  if (loading) {
    return (
      <AdminLayout title="Hiérarchie des Utilisateurs">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Hiérarchie des Utilisateurs">
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Hiérarchie des Utilisateurs</h1>
            <p className="text-muted-foreground">
              Gérez la structure hiérarchique de votre organisation
            </p>
          </div>
          <Button onClick={handleAddUser}>
            <PlusCircle className="h-4 w-4 mr-2" />
            Nouvel Utilisateur
          </Button>
        </div>

        {/* Filtres */}
        <Card>
          <CardContent className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Rechercher par nom ou email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={selectedDirection} onValueChange={setSelectedDirection}>
                <SelectTrigger>
                  <SelectValue placeholder="Filtrer par direction" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Toutes les directions</SelectItem>
                  {uniqueDirections.map((direction) => (
                    <SelectItem key={direction} value={direction}>
                      {direction}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={selectedSousDirection} onValueChange={setSelectedSousDirection}>
                <SelectTrigger>
                  <SelectValue placeholder="Filtrer par sous-direction" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Toutes les sous-directions</SelectItem>
                  {uniqueSousDirections.map((sousDirection) => (
                    <SelectItem key={sousDirection} value={sousDirection}>
                      {sousDirection}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={selectedService} onValueChange={setSelectedService}>
                <SelectTrigger>
                  <SelectValue placeholder="Filtrer par service" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les services</SelectItem>
                  {uniqueServices.map((service) => (
                    <SelectItem key={service} value={service}>
                      {service}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          {filteredHierarchy.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">Aucun utilisateur trouvé</h3>
                <p className="text-muted-foreground mb-4">
                  {searchTerm || selectedDirection || selectedSousDirection || selectedService ? 
                    'Aucun utilisateur ne correspond aux critères de recherche' :
                    'Commencez par créer votre premier utilisateur'}
                </p>
                <Button onClick={handleAddUser}>
                  <PlusCircle className="h-4 w-4 mr-2" />
                  Créer un Utilisateur
                </Button>
              </CardContent>
            </Card>
          ) : (
            filteredHierarchy.map((user) => (
              <UserTreeNode
                key={user.id}
                user={user}
                level={0}
                onEdit={handleEditUser}
                onDelete={handleDeleteUser}
                onAddSubordinate={handleAddSubordinate}
                onDirectionClick={handleDirectionClick}
                onSousDirectionClick={handleSousDirectionClick}
                onServiceClick={handleServiceClick}
              />
            ))
          )}
        </div>

        {/* Dialog Création Utilisateur */}
        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>
                {managerId ? 'Ajouter un Subordonné' : 'Nouvel Utilisateur'}
              </DialogTitle>
              <DialogDescription>
                {managerId ? 'Créez un nouvel utilisateur sous la supervision d\'un manager' : 'Créez un nouvel utilisateur dans le système'}
              </DialogDescription>
            </DialogHeader>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name">Nom complet *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  required
                  placeholder="Ex: Jean Dupont"
                />
              </div>
              
              <div>
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  required
                  placeholder="jean.dupont@example.com"
                />
              </div>
              
              <div>
                <Label htmlFor="password">Mot de passe *</Label>
                <Input
                  id="password"
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                  required
                  placeholder="Mot de passe temporaire"
                />
              </div>
              
              <div>
                <Label htmlFor="role">Rôle *</Label>
                <Select
                  value={formData.role}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, role: value as any }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner un rôle" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="user">Utilisateur</SelectItem>
                    <SelectItem value="manager">Manager</SelectItem>
                    <SelectItem value="admin">Administrateur</SelectItem>
                    <SelectItem value="superadmin">Super Administrateur</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="direction">Direction</Label>
                <Select
                  value={formData.direction_id?.toString() || ''}
                  onValueChange={(value) => {
                    const directionId = value ? parseInt(value) : undefined;
                    setFormData(prev => ({ 
                      ...prev, 
                      direction_id: directionId,
                      sous_direction_id: undefined,
                      service_id: undefined
                    }));
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner une direction" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Aucune direction</SelectItem>
                    {directions.map((direction) => (
                      <SelectItem key={direction.id} value={direction.id.toString()}>
                        {direction.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              {formData.direction_id && (
                <div>
                  <Label htmlFor="sous-direction">Sous-Direction</Label>
                  <Select
                    value={formData.sous_direction_id?.toString() || ''}
                    onValueChange={(value) => {
                      const sousDirectionId = value ? parseInt(value) : undefined;
                      setFormData(prev => ({ 
                        ...prev, 
                        sous_direction_id: sousDirectionId,
                        service_id: undefined
                      }));
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner une sous-direction" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Aucune sous-direction</SelectItem>
                      {sousDirections.map((sousDirection) => (
                        <SelectItem key={sousDirection.id} value={sousDirection.id.toString()}>
                          {sousDirection.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
              
              {formData.sous_direction_id && (
                <div>
                  <Label htmlFor="service">Service</Label>
                  <Select
                    value={formData.service_id?.toString() || ''}
                    onValueChange={(value) => {
                      const serviceId = value ? parseInt(value) : undefined;
                      setFormData(prev => ({ ...prev, service_id: serviceId }));
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner un service" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Aucun service</SelectItem>
                      {services.map((service) => (
                        <SelectItem key={service.id} value={service.id.toString()}>
                          {service.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
              
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setShowDialog(false)}>
                  Annuler
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  Créer
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Dialog Modification Rôle */}
        <Dialog open={showRoleDialog} onOpenChange={setShowRoleDialog}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Modifier le Rôle</DialogTitle>
              <DialogDescription>
                Modifiez le rôle et l'affectation de {editingUser?.name}
              </DialogDescription>
            </DialogHeader>
            
            <form onSubmit={handleRoleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="role-edit">Rôle *</Label>
                <Select
                  value={roleData.role}
                  onValueChange={(value) => setRoleData(prev => ({ ...prev, role: value as any }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner un rôle" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="user">Utilisateur</SelectItem>
                    <SelectItem value="manager">Manager</SelectItem>
                    <SelectItem value="admin">Administrateur</SelectItem>
                    <SelectItem value="superadmin">Super Administrateur</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="direction-edit">Direction</Label>
                <Select
                  value={roleData.direction_id?.toString() || ''}
                  onValueChange={(value) => {
                    const directionId = value ? parseInt(value) : undefined;
                    setRoleData(prev => ({ 
                      ...prev, 
                      direction_id: directionId,
                      sous_direction_id: undefined,
                      service_id: undefined
                    }));
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner une direction" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Aucune direction</SelectItem>
                    {directions.map((direction) => (
                      <SelectItem key={direction.id} value={direction.id.toString()}>
                        {direction.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setShowRoleDialog(false)}>
                  Annuler
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  Mettre à jour
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Dialog Détails */}
        <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center space-x-2">
                {selectedDetails?.type === 'direction' && <Building className="h-5 w-5" />}
                {selectedDetails?.type === 'sous-direction' && <MapPin className="h-5 w-5" />}
                {selectedDetails?.type === 'service' && <Building2 className="h-5 w-5" />}
                <span>Détails {selectedDetails?.type === 'direction' ? 'de la Direction' : selectedDetails?.type === 'sous-direction' ? 'de la Sous-Direction' : 'du Service'}</span>
              </DialogTitle>
              <DialogDescription>
                Informations détaillées sur {selectedDetails?.name}
              </DialogDescription>
            </DialogHeader>
            
            {selectedDetails && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">Nom</Label>
                    <p className="text-sm font-semibold">{selectedDetails.name}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">Type</Label>
                    <Badge variant="default">
                      {selectedDetails.type === 'direction' ? 'Direction' : 
                       selectedDetails.type === 'sous-direction' ? 'Sous-Direction' : 'Service'}
                    </Badge>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 bg-blue-50 rounded-lg">
                    <Users className="h-6 w-6 mx-auto mb-1 text-blue-600" />
                    <p className="text-sm font-medium text-blue-600">{selectedDetails.users_count || 0}</p>
                    <p className="text-xs text-muted-foreground">Utilisateurs</p>
                  </div>
                  <div className="text-center p-3 bg-green-50 rounded-lg">
                    <UserCheck className="h-6 w-6 mx-auto mb-1 text-green-600" />
                    <p className="text-sm font-medium text-green-600">{selectedDetails.managers_count || 0}</p>
                    <p className="text-xs text-muted-foreground">Managers</p>
                  </div>
                </div>
              </div>
            )}
            
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowDetailsDialog(false)}>
                Fermer
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
};

export default UserHierarchy;