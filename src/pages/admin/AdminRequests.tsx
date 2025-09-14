import React, { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Search, Filter, CheckCircle, XCircle, Clock, MoreHorizontal, Eye, MessageSquare, Download, RefreshCw, Plus, Trash2 } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Avatar } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { demandeService, Demande, CreateDemandeData } from '@/services/demande.service';
import { taskService, CreateTaskData } from '@/services/task.service';
import { authService } from '@/services/auth.service';
import webSocketService from '@/services/websocket.service';
import { useToast } from '@/hooks/use-toast';

// Types pour les statuts
type StatusFrench = 'En attente' | 'En cours' | 'Validée' | 'Rejetée';
type StatusEnglish = 'pending' | 'in_progress' | 'validated' | 'rejected';
type StatusUnion = StatusFrench | StatusEnglish;

// Interface pour les demandes avec les champs supplémentaires pour l'admin
interface AdminDemande extends Demande {
  requester?: string;
  email?: string;
  title?: string;
  date?: string;
  lastUpdate?: string;
}

// Fonction utilitaire pour normaliser les statuts
const normalizeStatus = (status: string): StatusFrench => {
  const statusMap: { [key: string]: StatusFrench } = {
    'pending': 'En attente',
    'En attente': 'En attente',
    'in_progress': 'En cours',
    'En cours': 'En cours',
    'validated': 'Validée',
    'Validée': 'Validée',
    'rejected': 'Rejetée',
    'Rejetée': 'Rejetée'
  };
  return statusMap[status] || 'En attente';
};

// Fonction pour vérifier si une demande est en attente
const isPendingStatus = (status: string): boolean => {
  const normalizedStatus = normalizeStatus(status);
  return normalizedStatus === 'En attente';
};

const AdminRequests = () => {
  const [searchValue, setSearchValue] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [selectedRequest, setSelectedRequest] = useState<AdminDemande | null>(null);
  const [showRequestDetails, setShowRequestDetails] = useState(false);
  const [isCreateDemandeOpen, setIsCreateDemandeOpen] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [requests, setRequests] = useState<AdminDemande[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const { toast } = useToast();

  // État pour la nouvelle demande
  const [newDemande, setNewDemande] = useState<CreateDemandeData>({
    subject: '',
    description: '',
    priority: 'Normale',
    user_id: parseInt(localStorage.getItem('userId') || '1')
  });

  // Charger les demandes au montage du composant et initialiser WebSocket
  useEffect(() => {
    loadCurrentUser();
    loadRequests();
    
    // Écouter les mises à jour WebSocket
    webSocketService.listenForDemandeUpdated((updatedDemande) => {
      setRequests(prev => prev.map(d => d.id === updatedDemande.id ? updatedDemande : d));
    });

    return () => {
      webSocketService.stopListeningForDemandeUpdated();
    };
  }, []);

  const loadCurrentUser = async () => {
    try {
      const user = await authService.getProfile();
      setCurrentUser(user);
    } catch (error) {
      console.error('Erreur lors du chargement du profil utilisateur:', error);
    }
  };

  const loadRequests = async () => {
    try {
      setLoading(true);
      const data = await demandeService.getAllDemandes();
      
      console.log('📊 Données brutes reçues:', data.length, 'demandes');
      console.log('📊 Première demande:', data[0]);
      
      // Filtrer les demandes selon l'organisme de l'utilisateur actuel
      const user = await authService.getProfile();
      console.log('👤 Utilisateur actuel:', {
        role: user.role,
        direction_id: user.direction_id,
        sous_direction_id: user.sous_direction_id,
        service_id: user.service_id
      });
      
      const filteredData = data.filter(demande => {
        // Si l'utilisateur est superadmin, il voit toutes les demandes
        if (user.role === 'superadmin') {
          console.log('✅ Superadmin - Demande acceptée:', demande.id);
          return true;
        }
        
        // Filtrage hiérarchique : un utilisateur voit les demandes de son niveau et des niveaux inférieurs
        // Vérifier d'abord la direction
        if (user.direction_id && demande.direction_id !== user.direction_id) {
          console.log('❌ Direction différente - Demande rejetée:', demande.id, 
            'User direction:', user.direction_id, 'Demande direction:', demande.direction_id);
          return false;
        }
        
        // Si l'utilisateur a une sous_direction_id, il peut voir :
        // - Les demandes sans sous_direction_id (niveau direction) - TOUJOURS ACCEPTÉES
        // - Les demandes de sa sous_direction_id
        if (user.sous_direction_id) {
          // Si la demande a une sous_direction_id, elle doit correspondre à celle de l'utilisateur
          if (demande.sous_direction_id && demande.sous_direction_id !== user.sous_direction_id) {
            console.log('❌ Sous-direction différente - Demande rejetée:', demande.id,
              'User sous_direction:', user.sous_direction_id, 'Demande sous_direction:', demande.sous_direction_id);
            return false;
          }
          // Si la demande n'a pas de sous_direction_id, c'est une demande de niveau direction - ACCEPTÉE
          if (!demande.sous_direction_id) {
            console.log('✅ Demande de niveau direction acceptée pour sous-directeur:', demande.id);
          }
        }
        
        // Si l'utilisateur a un service_id, il peut voir :
        // - Les demandes sans service_id (niveau direction ou sous_direction) - TOUJOURS ACCEPTÉES
        // - Les demandes de son service_id
        if (user.service_id) {
          // Si la demande a un service_id, il doit correspondre à celui de l'utilisateur
          if (demande.service_id && demande.service_id !== user.service_id) {
            console.log('❌ Service différent - Demande rejetée:', demande.id,
              'User service:', user.service_id, 'Demande service:', demande.service_id);
            return false;
          }
          // Si la demande n'a pas de service_id, c'est une demande de niveau supérieur - ACCEPTÉE
          if (!demande.service_id) {
            console.log('✅ Demande de niveau supérieur acceptée pour chef de service:', demande.id);
          }
        }
        
        console.log('✅ Demande acceptée:', demande.id);
        return true;
      });
      
      console.log('📊 Demandes après filtrage:', filteredData.length, 'demandes');
      // Mapper les données pour inclure les champs nécessaires à l'admin
      const mappedData: AdminDemande[] = filteredData.map(demande => ({
        ...demande,
        title: demande.subject,
        requester: demande.requester || 'Utilisateur inconnu',
        email: demande.email || 'email@example.com',
        date: formatDate(demande.submission_date),
        lastUpdate: formatDate(demande.last_update)
      }));
      setRequests(mappedData);
    } catch (error) {
      console.error('Erreur lors du chargement des demandes:', error);
      toast({
        title: "Erreur",
        description: "Impossible de charger les demandes.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Fonction pour formater les dates
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR');
  };

  // Fonction pour créer une nouvelle demande
  const handleCreateDemande = async () => {
    try {
      if (!newDemande.subject.trim()) {
        toast({
          title: "Erreur",
          description: "Le sujet de la demande est obligatoire.",
          variant: "destructive",
        });
        return;
      }

      // Ajouter les informations organisationnelles de l'utilisateur actuel
      const user = await authService.getProfile();
      const demandeData = {
        ...newDemande,
        direction_id: user.direction_id,
        sous_direction_id: user.sous_direction_id,
        service_id: user.service_id,
        user_id: user.id
      };

      await demandeService.createDemande(demandeData);
      
      toast({
        title: "Demande créée",
        description: "La demande a été créée avec succès.",
      });

      // Réinitialiser le formulaire
      setNewDemande({
        subject: '',
        description: '',
        priority: 'Normale',
        user_id: user.id
      });
      
      setIsCreateDemandeOpen(false);
      
      // Recharger les demandes
      loadRequests();
    } catch (error) {
      console.error('Erreur lors de la création de la demande:', error);
      toast({
        title: "Erreur",
        description: "Une erreur est survenue lors de la création de la demande.",
        variant: "destructive",
      });
    }
  };

  const filteredRequests = requests.filter(request => {
    // Filter by search - amélioration pour inclure email et recherche plus flexible
    const searchLower = searchValue.toLowerCase();
    const matchesSearch = 
      (request.title || request.subject || '').toLowerCase().includes(searchLower) || 
      (request.requester || '').toLowerCase().includes(searchLower) ||
      (request.email || '').toLowerCase().includes(searchLower) ||
      request.id.toLowerCase().includes(searchLower) ||
      (request.description || '').toLowerCase().includes(searchLower);
      
    // Filter by tab - utilisation de normalizeStatus pour éviter les erreurs de type
    const normalizedStatus = normalizeStatus(request.status);
    
    console.log('🔍 Debug filtrage:', {
      requestId: request.id,
      requestStatus: request.status,
      normalizedStatus: normalizedStatus,
      activeTab: activeTab,
      matchesSearch: matchesSearch,
      isPending: normalizedStatus === 'En attente',
      finalResult: activeTab === 'pending' ? matchesSearch && normalizedStatus === 'En attente' : 'other'
    });
    
    if (activeTab === 'all') return matchesSearch;
    if (activeTab === 'pending') return matchesSearch && normalizedStatus === 'En attente';
    if (activeTab === 'inProgress') return matchesSearch && normalizedStatus === 'En cours';
    if (activeTab === 'validated') return matchesSearch && normalizedStatus === 'Validée';
    if (activeTab === 'rejected') return matchesSearch && normalizedStatus === 'Rejetée';
    
    return matchesSearch;
  });

  const handleViewRequest = (request: AdminDemande) => {
    setSelectedRequest(request);
    setShowRequestDetails(true);
  };

  const handleAddComment = async () => {
    if (newComment.trim() === '' || !selectedRequest) return;
    
    try {
      // TODO: Implémenter l'ajout de commentaires via l'API
      console.log(`Adding comment to request ${selectedRequest.id}: ${newComment}`);
      toast({
        title: "Commentaire ajouté",
        description: "Le commentaire a été ajouté avec succès.",
      });
      setNewComment('');
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible d'ajouter le commentaire.",
        variant: "destructive",
      });
    }
  };

  const handleApproveRequest = async (request: AdminDemande) => {
    try {
      // Mettre à jour le statut de la demande
      await demandeService.updateDemande(request.id, { status: 'Validée' });
      
      // Créer automatiquement une tâche à partir de la demande approuvée
      const taskData: CreateTaskData = {
        title: request.subject,
        description: request.description || '',
        priority: request.priority === 'Haute' ? 'high' : request.priority === 'Basse' ? 'low' : 'medium',
        status: 'notStarted',
        progress: 0,
        user_id: request.user_id,
        direction_id: request.direction_id,
        sous_direction_id: request.sous_direction_id,
        service_id: request.service_id
      };
      
      const createdTask = await taskService.createTask(taskData);
      
      if (createdTask) {
        toast({
          title: "Demande approuvée",
          description: `La demande ${request.id} a été approuvée et convertie en tâche #${createdTask.id}.`,
        });
      } else {
        toast({
          title: "Demande approuvée",
          description: `La demande ${request.id} a été approuvée mais la création de tâche a échoué.`,
          variant: "destructive",
        });
      }
      
      loadRequests(); // Recharger les données
    } catch (error) {
      console.error('Erreur lors de l\'approbation de la demande:', error);
      toast({
        title: "Erreur",
        description: "Impossible d'approuver la demande.",
        variant: "destructive",
      });
    }
  };

  const handleRejectRequest = async (request: AdminDemande) => {
    try {
      await demandeService.updateDemande(request.id, { status: 'Rejetée' });
      toast({
         title: "Demande rejetée",
         description: `La demande ${request.id} a été rejetée.`,
       });
      loadRequests(); // Recharger les données
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de rejeter la demande.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteRequest = async (request: AdminDemande) => {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer définitivement la demande "${request.subject}" ?

Cette action est irréversible.`)) {
      return;
    }

    try {
      await demandeService.deleteDemande(request.id);
      toast({
        title: "Demande supprimée",
        description: `La demande ${request.id} a été supprimée avec succès.`,
      });
      loadRequests(); // Recharger les données
    } catch (error) {
      console.error('Erreur lors de la suppression de la demande:', error);
      toast({
        title: "Erreur",
        description: "Une erreur est survenue lors de la suppression de la demande.",
        variant: "destructive",
      });
    }
  };

  const getStatusIcon = (status: string) => {
    switch(status) {
      case 'En attente':
        return <Clock size={14} className="mr-1 text-amber-500" />;
      case 'En cours':
        return <Clock size={14} className="mr-1 text-blue-500" />;
      case 'Validée':
        return <CheckCircle size={14} className="mr-1 text-green-500" />;
      case 'Rejetée':
        return <XCircle size={14} className="mr-1 text-red-500" />;
      default:
        return null;
    }
  };

  const getStatusClass = (status: string) => {
    switch(status) {
      case 'En attente':
        return 'bg-amber-100 text-amber-800';
      case 'En cours':
        return 'bg-blue-100 text-blue-800';
      case 'Validée':
        return 'bg-green-100 text-green-800';
      case 'Rejetée':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityClass = (priority: string) => {
    switch(priority) {
      case 'Haute':
        return 'bg-red-100 text-red-800';
      case 'Normale':
        return 'bg-blue-100 text-blue-800';
      case 'Basse':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <AdminLayout title="Gestion des Demandes">
        <div className="flex justify-center items-center h-64">
          <div className="text-center">
            <RefreshCw className="animate-spin h-8 w-8 mx-auto mb-4" />
            <p>Chargement des demandes...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Gestion des Demandes">
      <div className="mb-6 flex flex-col md:flex-row gap-4 md:items-center md:justify-between">
        <div className="relative w-full md:w-64">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
          <Input
            type="text"
            placeholder="Rechercher par titre, utilisateur, email..."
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
                Toutes les demandes
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSearchValue('Haute')}>
                Priorité haute
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSearchValue('Normale')}>
                Priorité normale
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSearchValue('Basse')}>
                Priorité basse
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Dialog open={isCreateDemandeOpen} onOpenChange={setIsCreateDemandeOpen}>
            <Button asChild>
              <DialogTrigger className="gap-2">
                <Plus size={16} />
                Nouvelle Demande
              </DialogTrigger>
            </Button>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Nouvelle demande</DialogTitle>
                <DialogDescription>
                  Créez une nouvelle demande en tant qu'administrateur.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="title">Titre de la demande</Label>
                  <Input 
                    id="title" 
                    placeholder="Titre de la demande" 
                    value={newDemande.subject}
                    onChange={(e) => setNewDemande({...newDemande, subject: e.target.value})}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea 
                    id="description" 
                    placeholder="Description détaillée de la demande..." 
                    value={newDemande.description || ''}
                    onChange={(e) => setNewDemande({...newDemande, description: e.target.value})}
                    rows={4}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="priority">Priorité</Label>
                  <Select
                    value={newDemande.priority || 'Normale'}
                    onValueChange={(value) => setNewDemande({...newDemande, priority: value as 'Haute' | 'Normale' | 'Basse'})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Basse">Basse</SelectItem>
                      <SelectItem value="Normale">Normale</SelectItem>
                      <SelectItem value="Haute">Haute</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="attachments">Pièces jointes</Label>
                  <Input id="attachments" type="file" multiple className="cursor-pointer" />
                  <p className="text-xs text-muted-foreground">Vous pouvez ajouter plusieurs fichiers (max 5MB par fichier)</p>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsCreateDemandeOpen(false)}>Annuler</Button>
                <Button type="button" onClick={handleCreateDemande}>Créer la demande</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab}>
        <div className="flex justify-between items-center mb-4">
          <TabsList>
            <TabsTrigger value="all">Toutes</TabsTrigger>
            <TabsTrigger value="pending">En attente</TabsTrigger>
            <TabsTrigger value="inProgress">En cours</TabsTrigger>
            <TabsTrigger value="validated">Validées</TabsTrigger>
            <TabsTrigger value="rejected">Rejetées</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="all" className="mt-0">
          <Card>
            <CardHeader>
              <CardTitle>Liste des demandes ({filteredRequests.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[80px]">ID</TableHead>
                    <TableHead>Titre</TableHead>
                    <TableHead>Demandeur</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Priorité</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRequests.map((request) => (
                    <TableRow key={request.id}>
                      <TableCell className="font-medium">{request.id}</TableCell>
                      <TableCell>{request.title || request.subject}</TableCell>
                      <TableCell>{request.requester || 'Utilisateur inconnu'}</TableCell>
                      <TableCell>{request.date || formatDate(request.submission_date)}</TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityClass(request.priority || 'Normale')}`}>
                          {request.priority || 'Normale'}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusClass(request.status)}`}>
                          {getStatusIcon(request.status)}
                          {request.status}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal size={16} />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleViewRequest(request)}>
                              <Eye size={14} className="mr-2" />
                              Voir les détails
                            </DropdownMenuItem>
                            {/* Debug info - moved to useEffect for proper logging */}
                            {isPendingStatus(request.status) && currentUser && request.user_id !== currentUser.id && (
                              <>
                                <DropdownMenuItem onClick={() => handleApproveRequest(request)}>
                                  <CheckCircle size={14} className="mr-2 text-green-500" />
                                  Approuver
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleRejectRequest(request)}>
                                  <XCircle size={14} className="mr-2 text-red-500" />
                                  Rejeter
                                </DropdownMenuItem>
                              </>
                            )}
                            {isPendingStatus(request.status) && currentUser && request.user_id === currentUser.id && (
                              <DropdownMenuItem disabled className="text-gray-400">
                                <CheckCircle size={14} className="mr-2" />
                                Vous ne pouvez pas approuver votre propre demande
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem>
                              <MessageSquare size={14} className="mr-2" />
                              Commenter
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleDeleteRequest(request)} className="text-red-600">
                              <Trash2 size={14} className="mr-2" />
                              Supprimer
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pending" className="mt-0">
          <Card>
            <CardHeader>
              <CardTitle>Demandes en attente</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[80px]">ID</TableHead>
                    <TableHead>Titre</TableHead>
                    <TableHead>Demandeur</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Priorité</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRequests.map((request) => (
                    <TableRow key={request.id}>
                      <TableCell className="font-medium">{request.id}</TableCell>
                      <TableCell>{request.title || request.subject}</TableCell>
                      <TableCell>{request.requester || 'Utilisateur inconnu'}</TableCell>
                      <TableCell>{request.date || formatDate(request.submission_date)}</TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityClass(request.priority || 'Normale')}`}>
                          {request.priority || 'Normale'}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusClass(request.status)}`}>
                          {getStatusIcon(request.status)}
                          {request.status}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal size={16} />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleViewRequest(request)}>
                              <Eye size={14} className="mr-2" />
                              Voir les détails
                            </DropdownMenuItem>
                            {isPendingStatus(request.status) && currentUser && request.user_id !== currentUser.id && (
                              <>
                                <DropdownMenuItem onClick={() => handleApproveRequest(request)}>
                                  <CheckCircle size={14} className="mr-2 text-green-500" />
                                  Approuver
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleRejectRequest(request)}>
                                  <XCircle size={14} className="mr-2 text-red-500" />
                                  Rejeter
                                </DropdownMenuItem>
                              </>
                            )}
                            {isPendingStatus(request.status) && currentUser && request.user_id === currentUser.id && (
                              <DropdownMenuItem disabled className="text-gray-400">
                                <CheckCircle size={14} className="mr-2" />
                                Vous ne pouvez pas approuver votre propre demande
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem>
                              <MessageSquare size={14} className="mr-2" />
                              Commenter
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="inProgress" className="mt-0">
          <Card>
            <CardHeader>
              <CardTitle>Demandes en cours</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[80px]">ID</TableHead>
                    <TableHead>Titre</TableHead>
                    <TableHead>Demandeur</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Priorité</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRequests.map((request) => (
                    <TableRow key={request.id}>
                      <TableCell className="font-medium">{request.id}</TableCell>
                      <TableCell>{request.title || request.subject}</TableCell>
                      <TableCell>{request.requester || 'Utilisateur inconnu'}</TableCell>
                      <TableCell>{request.date || formatDate(request.submission_date)}</TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityClass(request.priority || 'Normale')}`}>
                          {request.priority || 'Normale'}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusClass(request.status)}`}>
                          {getStatusIcon(request.status)}
                          {request.status}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal size={16} />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleViewRequest(request)}>
                              <Eye size={14} className="mr-2" />
                              Voir les détails
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <MessageSquare size={14} className="mr-2" />
                              Commenter
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleDeleteRequest(request)} className="text-red-600">
                              <Trash2 size={14} className="mr-2" />
                              Supprimer
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="validated" className="mt-0">
          <Card>
            <CardHeader>
              <CardTitle>Demandes validées</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[80px]">ID</TableHead>
                    <TableHead>Titre</TableHead>
                    <TableHead>Demandeur</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Priorité</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRequests.map((request) => (
                    <TableRow key={request.id}>
                      <TableCell className="font-medium">{request.id}</TableCell>
                      <TableCell>{request.title || request.subject}</TableCell>
                      <TableCell>{request.requester || 'Utilisateur inconnu'}</TableCell>
                      <TableCell>{request.date || formatDate(request.submission_date)}</TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityClass(request.priority || 'Normale')}`}>
                          {request.priority || 'Normale'}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusClass(request.status)}`}>
                          {getStatusIcon(request.status)}
                          {request.status}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal size={16} />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleViewRequest(request)}>
                              <Eye size={14} className="mr-2" />
                              Voir les détails
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <MessageSquare size={14} className="mr-2" />
                              Commenter
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleDeleteRequest(request)} className="text-red-600">
                              <Trash2 size={14} className="mr-2" />
                              Supprimer
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="rejected" className="mt-0">
          <Card>
            <CardHeader>
              <CardTitle>Demandes rejetées</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[80px]">ID</TableHead>
                    <TableHead>Titre</TableHead>
                    <TableHead>Demandeur</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Priorité</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRequests.map((request) => (
                    <TableRow key={request.id}>
                      <TableCell className="font-medium">{request.id}</TableCell>
                      <TableCell>{request.title || request.subject}</TableCell>
                      <TableCell>{request.requester || 'Utilisateur inconnu'}</TableCell>
                      <TableCell>{request.date || formatDate(request.submission_date)}</TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityClass(request.priority || 'Normale')}`}>
                          {request.priority || 'Normale'}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusClass(request.status)}`}>
                          {getStatusIcon(request.status)}
                          {request.status}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal size={16} />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleViewRequest(request)}>
                              <Eye size={14} className="mr-2" />
                              Voir les détails
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <MessageSquare size={14} className="mr-2" />
                              Commenter
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleDeleteRequest(request)} className="text-red-600">
                              <Trash2 size={14} className="mr-2" />
                              Supprimer
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Request Details Dialog */}
      {selectedRequest && (
        <Dialog open={showRequestDetails} onOpenChange={setShowRequestDetails}>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <span>Demande {selectedRequest.id}</span>
                <Badge className={getStatusClass(selectedRequest.status)}>
                  {getStatusIcon(selectedRequest.status)}
                  {selectedRequest.status}
                </Badge>
              </DialogTitle>
              <DialogDescription>
                {selectedRequest.title}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium">Demandeur</p>
                  <p className="text-sm">{selectedRequest.requester}</p>
                </div>
                <div>
                  <p className="text-sm font-medium">Email</p>
                  <p className="text-sm">{selectedRequest.email}</p>
                </div>
                <div>
                  <p className="text-sm font-medium">Date de soumission</p>
                  <p className="text-sm">{selectedRequest.date || formatDate(selectedRequest.submission_date)}</p>
                </div>
                <div>
                  <p className="text-sm font-medium">Dernière mise à jour</p>
                  <p className="text-sm">{selectedRequest.lastUpdate || formatDate(selectedRequest.last_update)}</p>
                </div>
                <div>
                  <p className="text-sm font-medium">Priorité</p>
                  <Badge className={getPriorityClass(selectedRequest.priority || 'Normale')}>
                    {selectedRequest.priority || 'Normale'}
                  </Badge>
                </div>
              </div>

              <div>
                <p className="text-sm font-medium mb-1">Description</p>
                <p className="text-sm bg-gray-50 p-3 rounded-md">{selectedRequest.description || selectedRequest.subject}</p>
              </div>

              <div>
                <p className="text-sm font-medium mb-1">Documents joints</p>
                <div className="flex flex-wrap gap-2">
                  {selectedRequest.documents && selectedRequest.documents.length > 0 ? (
                    selectedRequest.documents.map((doc: string, index: number) => (
                      <div key={index} className="flex items-center bg-gray-50 px-3 py-2 rounded-md text-sm">
                        <span>{doc}</span>
                        <Button variant="ghost" size="icon" className="h-6 w-6 ml-2">
                          <Download size={14} />
                        </Button>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-gray-500">Aucun document attaché</p>
                  )}
                </div>
              </div>

              <div>
                <p className="text-sm font-medium mb-1">Commentaires</p>
                <div className="space-y-3 max-h-40 overflow-y-auto">
                  {selectedRequest.comments && selectedRequest.comments.length > 0 ? (
                    selectedRequest.comments.map((comment: any, index: number) => (
                      <div key={index} className="bg-gray-50 p-3 rounded-md">
                        <div className="flex items-center gap-2 mb-1">
                          <Avatar className="h-6 w-6">
                            <span className="text-xs">{(comment.user || comment.author || 'U').substring(0, 2)}</span>
                          </Avatar>
                          <span className="text-sm font-medium">{comment.user || comment.author || 'Utilisateur'}</span>
                          <Badge variant="outline" className="text-xs">{comment.role || 'Utilisateur'}</Badge>
                          <span className="text-xs text-gray-500 ml-auto">{comment.date || formatDate(comment.created_at)}</span>
                        </div>
                        <p className="text-sm">{comment.content || comment.message}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-gray-500">Aucun commentaire pour le moment.</p>
                  )}
                </div>
              </div>

              <div>
                <p className="text-sm font-medium mb-1">Ajouter un commentaire</p>
                <Textarea
                  placeholder="Votre commentaire..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="min-h-[80px]"
                />
              </div>
            </div>
            <DialogFooter className="flex justify-between">
              <div className="flex gap-2">
                {isPendingStatus(selectedRequest.status) && (
                  <>
                    <Button 
                      variant="outline" 
                      className="gap-2 text-green-600"
                      onClick={() => handleApproveRequest(selectedRequest)}
                    >
                      <CheckCircle size={16} />
                      Approuver
                    </Button>
                    <Button 
                      variant="outline" 
                      className="gap-2 text-red-600"
                      onClick={() => handleRejectRequest(selectedRequest)}
                    >
                      <XCircle size={16} />
                      Rejeter
                    </Button>
                  </>
                )}
              </div>
              <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={() => setShowRequestDetails(false)}>
                  Fermer
                </Button>
                <Button type="button" onClick={handleAddComment} disabled={newComment.trim() === ''}>
                  Envoyer commentaire
                </Button>
              </div>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </AdminLayout>
  );
};

export default AdminRequests;
