import React, { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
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
import { Badge } from '@/components/ui/badge';
import {
  PlusCircle,
  Building2,
  Users,
  UserCheck,
  Edit,
  Trash,
  MoreVertical,
  ChevronRight,
  ChevronDown,
  Loader2,
  Building,
  MapPin
} from 'lucide-react';
import {
  serviceManagementService,
  type Direction,
  type SousDirection,
  type Service,
  type CreateDirectionData,
  type CreateSousDirectionData,
  type CreateServiceData
} from '@/services/serviceManagement.service';
import { toast } from '@/hooks/use-toast';

interface DirectionTreeNodeProps {
  direction: Direction;
  onEdit: (direction: Direction) => void;
  onDelete: (directionId: number) => void;
  onAddSousDirection: (directionId: number) => void;
  onEditSousDirection: (sousDirection: SousDirection) => void;
  onDeleteSousDirection: (sousDirectionId: number) => void;
  onAddService: (sousDirectionId: number) => void;
  onEditService: (service: Service) => void;
  onDeleteService: (serviceId: number) => void;
  onDirectionClick: (direction: Direction) => void;
}

const DirectionTreeNode: React.FC<DirectionTreeNodeProps> = ({
  direction,
  onEdit,
  onDelete,
  onAddSousDirection,
  onEditSousDirection,
  onDeleteSousDirection,
  onAddService,
  onEditService,
  onDeleteService,
  onDirectionClick
}) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const hasSousDirections = direction.sous_directions && direction.sous_directions.length > 0;

  return (
    <div className="mb-4">
      <Card className="border-l-4 border-l-blue-500">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {hasSousDirections && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsExpanded(!isExpanded)}
                >
                  {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                </Button>
              )}
              {!hasSousDirections && <div className="w-8" />}
              
              <Building className="h-6 w-6 text-blue-600" />
              
              <div>
                <h3 
                  className="font-bold text-lg cursor-pointer hover:text-blue-600 transition-colors"
                  onClick={() => onDirectionClick(direction)}
                >
                  {direction.name}
                </h3>
                {direction.description && (
                  <p className="text-sm text-muted-foreground">{direction.description}</p>
                )}
                <div className="flex space-x-2 mt-2">
                  <Badge variant="default" className="bg-blue-100 text-blue-800">
                    Direction
                  </Badge>
                  <Badge variant="outline">
                    <Users className="h-3 w-3 mr-1" />
                    {direction.users_count || 0} utilisateurs
                  </Badge>
                  {(direction.managers_count || 0) > 0 && (
                    <Badge variant="outline">
                      <UserCheck className="h-3 w-3 mr-1" />
                      {direction.managers_count} managers
                    </Badge>
                  )}
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onAddSousDirection(direction.id)}
              >
                <PlusCircle className="h-4 w-4 mr-1" />
                Sous-Direction
              </Button>
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onClick={() => onEdit(direction)}>
                    <Edit className="h-4 w-4 mr-2" />
                    Modifier
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => onDelete(direction.id)}
                    className="text-red-600"
                  >
                    <Trash className="h-4 w-4 mr-2" />
                    Supprimer
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {hasSousDirections && isExpanded && (
        <div className="ml-8 mt-4 space-y-4">
          {direction.sous_directions!.map((sousDirection) => (
            <SousDirectionNode
              key={sousDirection.id}
              sousDirection={sousDirection}
              onEdit={onEditSousDirection}
              onDelete={onDeleteSousDirection}
              onAddService={onAddService}
              onEditService={onEditService}
              onDeleteService={onDeleteService}
            />
          ))}
        </div>
      )}
    </div>
  );
};

interface SousDirectionNodeProps {
  sousDirection: SousDirection;
  onEdit: (sousDirection: SousDirection) => void;
  onDelete: (sousDirectionId: number) => void;
  onAddService: (sousDirectionId: number) => void;
  onEditService: (service: Service) => void;
  onDeleteService: (serviceId: number) => void;
}

const SousDirectionNode: React.FC<SousDirectionNodeProps> = ({
  sousDirection,
  onEdit,
  onDelete,
  onAddService,
  onEditService,
  onDeleteService
}) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const hasServices = sousDirection.services && sousDirection.services.length > 0;

  return (
    <div>
      <Card className="border-l-4 border-l-green-500">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {hasServices && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsExpanded(!isExpanded)}
                >
                  {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                </Button>
              )}
              {!hasServices && <div className="w-8" />}
              
              <MapPin className="h-5 w-5 text-green-600" />
              
              <div>
                <h4 className="font-semibold text-md">{sousDirection.name}</h4>
                {sousDirection.description && (
                  <p className="text-sm text-muted-foreground">{sousDirection.description}</p>
                )}
                <div className="flex space-x-2 mt-1">
                  <Badge variant="secondary" className="bg-green-100 text-green-800">
                    Sous-Direction
                  </Badge>
                  <Badge variant="outline">
                    <Users className="h-3 w-3 mr-1" />
                    {sousDirection.users_count || 0} utilisateurs
                  </Badge>
                  {(sousDirection.managers_count || 0) > 0 && (
                    <Badge variant="outline">
                      <UserCheck className="h-3 w-3 mr-1" />
                      {sousDirection.managers_count} managers
                    </Badge>
                  )}
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onAddService(sousDirection.id)}
              >
                <PlusCircle className="h-4 w-4 mr-1" />
                Service
              </Button>
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onClick={() => onEdit(sousDirection)}>
                    <Edit className="h-4 w-4 mr-2" />
                    Modifier
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => onDelete(sousDirection.id)}
                    className="text-red-600"
                  >
                    <Trash className="h-4 w-4 mr-2" />
                    Supprimer
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {hasServices && isExpanded && (
        <div className="ml-8 mt-2 space-y-2">
          {sousDirection.services!.map((service) => (
            <ServiceNode
              key={service.id}
              service={service}
              onEdit={onEditService}
              onDelete={onDeleteService}
            />
          ))}
        </div>
      )}
    </div>
  );
};

interface ServiceNodeProps {
  service: Service;
  onEdit: (service: Service) => void;
  onDelete: (serviceId: number) => void;
}

const ServiceNode: React.FC<ServiceNodeProps> = ({ service, onEdit, onDelete }) => {
  return (
    <Card className="border-l-4 border-l-purple-500">
      <CardContent className="p-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Building2 className="h-4 w-4 text-purple-600" />
            <div>
              <h5 className="font-medium">{service.name}</h5>
              {service.description && (
                <p className="text-xs text-muted-foreground">{service.description}</p>
              )}
              <div className="flex space-x-2 mt-1">
                <Badge variant="outline" className="bg-purple-100 text-purple-800">
                  Service
                </Badge>
                <Badge variant="outline">
                  <Users className="h-3 w-3 mr-1" />
                  {service.users_count || 0} utilisateurs
                </Badge>
                {(service.managers_count || 0) > 0 && (
                  <Badge variant="outline">
                    <UserCheck className="h-3 w-3 mr-1" />
                    {service.managers_count} managers
                  </Badge>
                )}
              </div>
            </div>
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => onEdit(service)}>
                <Edit className="h-4 w-4 mr-2" />
                Modifier
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => onDelete(service.id)}
                className="text-red-600"
              >
                <Trash className="h-4 w-4 mr-2" />
                Supprimer
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardContent>
    </Card>
  );
};

const ServiceHierarchy = () => {
  const [directions, setDirections] = useState<Direction[]>([]);
  const [sousDirections, setSousDirections] = useState<SousDirection[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDirectionDialog, setShowDirectionDialog] = useState(false);
  const [showSousDirectionDialog, setShowSousDirectionDialog] = useState(false);
  const [showServiceDialog, setShowServiceDialog] = useState(false);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [selectedDirection, setSelectedDirection] = useState<Direction | null>(null);
  const [editingDirection, setEditingDirection] = useState<Direction | null>(null);
  const [editingSousDirection, setEditingSousDirection] = useState<SousDirection | null>(null);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [parentDirectionId, setParentDirectionId] = useState<number | null>(null);
  const [parentSousDirectionId, setParentSousDirectionId] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [directionFormData, setDirectionFormData] = useState<CreateDirectionData>({
    name: '',
    description: ''
  });
  
  const [sousDirectionFormData, setSousDirectionFormData] = useState<CreateSousDirectionData>({
    name: '',
    description: '',
    direction_id: 0
  });
  
  const [serviceFormData, setServiceFormData] = useState<CreateServiceData>({
    name: '',
    description: '',
    sous_direction_id: 0
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [directionsData, sousDirectionsData] = await Promise.all([
        serviceManagementService.getAllDirections(),
        serviceManagementService.getAllSousDirections()
      ]);
      setDirections(directionsData);
      setSousDirections(sousDirectionsData);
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

  // Direction handlers
  const handleAddDirection = () => {
    setEditingDirection(null);
    setDirectionFormData({ name: '', description: '' });
    setShowDirectionDialog(true);
  };

  const handleEditDirection = (direction: Direction) => {
    setEditingDirection(direction);
    setDirectionFormData({
      name: direction.name,
      description: direction.description || ''
    });
    setShowDirectionDialog(true);
  };

  const handleSubmitDirection = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (editingDirection) {
        await serviceManagementService.updateDirection(editingDirection.id, directionFormData);
        toast({
          title: "Succès",
          description: "Direction mise à jour avec succès"
        });
      } else {
        await serviceManagementService.createDirection(directionFormData);
        toast({
          title: "Succès",
          description: "Direction créée avec succès"
        });
      }
      setShowDirectionDialog(false);
      fetchData();
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.message || "Erreur lors de l'opération",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteDirection = async (directionId: number) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette direction ?')) {
      return;
    }

    try {
      await serviceManagementService.deleteDirection(directionId);
      toast({
        title: "Succès",
        description: "Direction supprimée avec succès"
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

  // Sous-Direction handlers
  const handleAddSousDirection = (directionId: number) => {
    setEditingSousDirection(null);
    setParentDirectionId(directionId);
    setSousDirectionFormData({
      name: '',
      description: '',
      direction_id: directionId
    });
    setShowSousDirectionDialog(true);
  };

  const handleEditSousDirection = (sousDirection: SousDirection) => {
    setEditingSousDirection(sousDirection);
    setSousDirectionFormData({
      name: sousDirection.name,
      description: sousDirection.description || '',
      direction_id: sousDirection.direction_id
    });
    setShowSousDirectionDialog(true);
  };

  const handleSubmitSousDirection = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (editingSousDirection) {
        await serviceManagementService.updateSousDirection(editingSousDirection.id, {
          name: sousDirectionFormData.name,
          description: sousDirectionFormData.description
        });
        toast({
          title: "Succès",
          description: "Sous-direction mise à jour avec succès"
        });
      } else {
        await serviceManagementService.createSousDirection(sousDirectionFormData);
        toast({
          title: "Succès",
          description: "Sous-direction créée avec succès"
        });
      }
      setShowSousDirectionDialog(false);
      fetchData();
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.message || "Erreur lors de l'opération",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteSousDirection = async (sousDirectionId: number) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette sous-direction ?')) {
      return;
    }

    try {
      await serviceManagementService.deleteSousDirection(sousDirectionId);
      toast({
        title: "Succès",
        description: "Sous-direction supprimée avec succès"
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

  // Service handlers
  const handleAddService = (sousDirectionId: number) => {
    setEditingService(null);
    setParentSousDirectionId(sousDirectionId);
    setServiceFormData({
      name: '',
      description: '',
      sous_direction_id: sousDirectionId
    });
    setShowServiceDialog(true);
  };

  const handleEditService = (service: Service) => {
    setEditingService(service);
    setServiceFormData({
      name: service.name,
      description: service.description || '',
      sous_direction_id: service.sous_direction_id
    });
    setShowServiceDialog(true);
  };

  const handleSubmitService = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (editingService) {
        await serviceManagementService.updateService(editingService.id, {
          name: serviceFormData.name,
          description: serviceFormData.description
        });
        toast({
          title: "Succès",
          description: "Service mis à jour avec succès"
        });
      } else {
        await serviceManagementService.createService(serviceFormData);
        toast({
          title: "Succès",
          description: "Service créé avec succès"
        });
      }
      setShowServiceDialog(false);
      fetchData();
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.message || "Erreur lors de l'opération",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteService = async (serviceId: number) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce service ?')) {
      return;
    }

    try {
      await serviceManagementService.deleteService(serviceId);
      toast({
        title: "Succès",
        description: "Service supprimé avec succès"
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

  const handleDirectionClick = (direction: Direction) => {
    setSelectedDirection(direction);
    setShowDetailsDialog(true);
  };

  if (loading) {
    return (
      <AdminLayout title="Hiérarchie Organisationnelle">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Hiérarchie Organisationnelle">
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Hiérarchie Organisationnelle</h1>
            <p className="text-muted-foreground">
              Gérez la structure organisationnelle : Directions → Sous-Directions → Services
            </p>
          </div>
          <Button onClick={handleAddDirection}>
            <PlusCircle className="h-4 w-4 mr-2" />
            Nouvelle Direction
          </Button>
        </div>

        <div className="space-y-6">
          {directions.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Building className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">Aucune direction configurée</h3>
                <p className="text-muted-foreground mb-4">
                  Commencez par créer votre première direction
                </p>
                <Button onClick={handleAddDirection}>
                  <PlusCircle className="h-4 w-4 mr-2" />
                  Créer une Direction
                </Button>
              </CardContent>
            </Card>
          ) : (
            directions.map((direction) => (
              <DirectionTreeNode
                key={direction.id}
                direction={direction}
                onEdit={handleEditDirection}
                onDelete={handleDeleteDirection}
                onAddSousDirection={handleAddSousDirection}
                onEditSousDirection={handleEditSousDirection}
                onDeleteSousDirection={handleDeleteSousDirection}
                onAddService={handleAddService}
                onEditService={handleEditService}
                onDeleteService={handleDeleteService}
                onDirectionClick={handleDirectionClick}
              />
            ))
          )}
        </div>

        {/* Dialog Direction */}
        <Dialog open={showDirectionDialog} onOpenChange={setShowDirectionDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingDirection ? 'Modifier la Direction' : 'Nouvelle Direction'}
              </DialogTitle>
              <DialogDescription>
                {editingDirection ? 'Modifiez les informations de la direction' : 'Créez une nouvelle direction'}
              </DialogDescription>
            </DialogHeader>
            
            <form onSubmit={handleSubmitDirection} className="space-y-4">
              <div>
                <Label htmlFor="direction-name">Nom de la direction *</Label>
                <Input
                  id="direction-name"
                  value={directionFormData.name}
                  onChange={(e) => setDirectionFormData(prev => ({ ...prev, name: e.target.value }))}
                  required
                  placeholder="Ex: Direction Générale"
                />
              </div>
              
              <div>
                <Label htmlFor="direction-description">Description</Label>
                <Textarea
                  id="direction-description"
                  value={directionFormData.description}
                  onChange={(e) => setDirectionFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Description de la direction..."
                  rows={3}
                />
              </div>
              
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setShowDirectionDialog(false)}>
                  Annuler
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  {editingDirection ? 'Mettre à jour' : 'Créer'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Dialog Sous-Direction */}
        <Dialog open={showSousDirectionDialog} onOpenChange={setShowSousDirectionDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingSousDirection ? 'Modifier la Sous-Direction' : 'Nouvelle Sous-Direction'}
              </DialogTitle>
              <DialogDescription>
                {editingSousDirection ? 'Modifiez les informations de la sous-direction' : 'Créez une nouvelle sous-direction'}
              </DialogDescription>
            </DialogHeader>
            
            <form onSubmit={handleSubmitSousDirection} className="space-y-4">
              <div>
                <Label htmlFor="sous-direction-name">Nom de la sous-direction *</Label>
                <Input
                  id="sous-direction-name"
                  value={sousDirectionFormData.name}
                  onChange={(e) => setSousDirectionFormData(prev => ({ ...prev, name: e.target.value }))}
                  required
                  placeholder="Ex: Sous-Direction Communication"
                />
              </div>
              
              <div>
                <Label htmlFor="sous-direction-description">Description</Label>
                <Textarea
                  id="sous-direction-description"
                  value={sousDirectionFormData.description}
                  onChange={(e) => setSousDirectionFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Description de la sous-direction..."
                  rows={3}
                />
              </div>
              
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setShowSousDirectionDialog(false)}>
                  Annuler
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  {editingSousDirection ? 'Mettre à jour' : 'Créer'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Dialog Service */}
        <Dialog open={showServiceDialog} onOpenChange={setShowServiceDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingService ? 'Modifier le Service' : 'Nouveau Service'}
              </DialogTitle>
              <DialogDescription>
                {editingService ? 'Modifiez les informations du service' : 'Créez un nouveau service'}
              </DialogDescription>
            </DialogHeader>
            
            <form onSubmit={handleSubmitService} className="space-y-4">
              <div>
                <Label htmlFor="service-name">Nom du service *</Label>
                <Input
                  id="service-name"
                  value={serviceFormData.name}
                  onChange={(e) => setServiceFormData(prev => ({ ...prev, name: e.target.value }))}
                  required
                  placeholder="Ex: Service Communication Interne"
                />
              </div>
              
              <div>
                <Label htmlFor="service-description">Description</Label>
                <Textarea
                  id="service-description"
                  value={serviceFormData.description}
                  onChange={(e) => setServiceFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Description du service..."
                  rows={3}
                />
              </div>
              
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setShowServiceDialog(false)}>
                  Annuler
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  {editingService ? 'Mettre à jour' : 'Créer'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Dialog Détails Direction */}
        <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center space-x-2">
                <Building className="h-5 w-5" />
                <span>Détails de la Direction</span>
              </DialogTitle>
              <DialogDescription>
                Informations détaillées sur {selectedDirection?.name}
              </DialogDescription>
            </DialogHeader>
            
            {selectedDirection && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">Nom</Label>
                    <p className="text-sm font-semibold">{selectedDirection.name}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">Type</Label>
                    <Badge variant="default" className="bg-blue-100 text-blue-800">
                      Direction
                    </Badge>
                  </div>
                </div>
                
                {selectedDirection.description && (
                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">Description</Label>
                    <p className="text-sm">{selectedDirection.description}</p>
                  </div>
                )}
                
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-3 bg-blue-50 rounded-lg">
                    <Users className="h-6 w-6 mx-auto mb-1 text-blue-600" />
                    <p className="text-sm font-medium text-blue-600">{selectedDirection.users_count || 0}</p>
                    <p className="text-xs text-muted-foreground">Utilisateurs</p>
                  </div>
                  <div className="text-center p-3 bg-green-50 rounded-lg">
                    <UserCheck className="h-6 w-6 mx-auto mb-1 text-green-600" />
                    <p className="text-sm font-medium text-green-600">{selectedDirection.managers_count || 0}</p>
                    <p className="text-xs text-muted-foreground">Managers</p>
                  </div>
                  <div className="text-center p-3 bg-purple-50 rounded-lg">
                    <MapPin className="h-6 w-6 mx-auto mb-1 text-purple-600" />
                    <p className="text-sm font-medium text-purple-600">{selectedDirection.sous_directions?.length || 0}</p>
                    <p className="text-xs text-muted-foreground">Sous-directions</p>
                  </div>
                </div>
                
                {selectedDirection.sous_directions && selectedDirection.sous_directions.length > 0 && (
                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">Sous-directions</Label>
                    <div className="mt-2 space-y-2">
                      {selectedDirection.sous_directions.map((sousDirection) => (
                        <div key={sousDirection.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                          <span className="text-sm font-medium">{sousDirection.name}</span>
                          <div className="flex space-x-2">
                            <Badge variant="outline">
                              <Users className="h-3 w-3 mr-1" />
                              {sousDirection.users_count || 0}
                            </Badge>
                            <Badge variant="outline">
                              <Building2 className="h-3 w-3 mr-1" />
                              {sousDirection.services?.length || 0} services
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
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

export default ServiceHierarchy;