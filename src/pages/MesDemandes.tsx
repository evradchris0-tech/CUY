
import React, { useState, useEffect } from 'react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { 
  Plus, 
  Search, 
  SlidersHorizontal, 
  ChevronDown, 
  Download, 
  RefreshCw, 
  Eye,
  Paperclip,
  Trash2
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from '@/components/ui/pagination';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { demandeService, Demande, CreateDemandeData } from '@/services/demande.service';
import webSocketService from '@/services/websocket.service';
import { useToast } from '@/hooks/use-toast';
import { useDebounce } from '@/hooks/use-debounce';

const statusConfig = {
  'En attente': { label: 'En attente', color: 'bg-amber-100 text-amber-700 hover:bg-amber-100' },
  'En cours': { label: 'En cours', color: 'bg-blue-100 text-blue-700 hover:bg-blue-100' },
  'Validée': { label: 'Acceptée', color: 'bg-green-100 text-green-700 hover:bg-green-100' },
  'Rejetée': { label: 'Refusée', color: 'bg-red-100 text-red-700 hover:bg-red-100' },
};

const MesDemandes = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearchQuery = useDebounce(searchQuery, 300);
  const [statusFilter, setStatusFilter] = useState('tous');
  const [selectedDemande, setSelectedDemande] = useState<Demande | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isCreateDemandeOpen, setIsCreateDemandeOpen] = useState(false);
  const [demandes, setDemandes] = useState<Demande[]>([]);
  const [loading, setLoading] = useState(true);
  const [attachments, setAttachments] = useState<any[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const updateFileInputRef = React.useRef<HTMLInputElement>(null);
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
    loadDemandes();
    
    // S'assurer que WebSocket est connecté
    if (!webSocketService.isSocketConnected()) {
      webSocketService.connect();
    }
    
    // Écouter les mises à jour de demandes avec gestion d'erreur
    const handleDemandeUpdate = (data: any) => {
      console.log('📋 Mise à jour de demande reçue:', data);
      try {
        // Optimiser en ne rechargeant que si nécessaire
        if (data.type === 'demande-created' || data.type === 'demande-updated' || data.type === 'demande-deleted' || data.type === 'demande-status-changed') {
          loadDemandes();
        }
      } catch (error) {
        console.error('Erreur lors du traitement de la mise à jour de demande:', error);
      }
    };
    
    webSocketService.onDemandeUpdate(handleDemandeUpdate);
    
    // Nettoyage lors du démontage
    return () => {
      webSocketService.offDemandeUpdate();
    };
  }, []);

  const loadDemandes = async () => {
    try {
      setLoading(true);
      const userId = parseInt(localStorage.getItem('userId') || '1'); // Récupérer l'ID utilisateur du localStorage
      const data = await demandeService.getUserDemandes(userId);
      setDemandes(data);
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

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const handleStatusFilter = (value: string) => {
    setStatusFilter(value);
  };

  const handleViewDetails = (demande: Demande) => {
    setSelectedDemande(demande);
    setIsDialogOpen(true);
  };

  const handleDownloadJustificatif = (id: string) => {
    toast({
      title: "Téléchargement du justificatif",
      description: `Le justificatif pour la demande ${id} a été téléchargé.`,
    });
  };

  const handleRelaunchDemande = (demande: Demande) => {
    toast({
      title: "Demande relancée",
      description: `Une nouvelle demande basée sur ${demande.id} a été créée.`,
    });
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

      await demandeService.createDemande(newDemande);
      
      toast({
        title: "Demande créée",
        description: "Votre demande a été créée avec succès.",
      });

      // Réinitialiser le formulaire
      setNewDemande({
        subject: '',
        description: '',
        priority: 'Normale',
        user_id: parseInt(localStorage.getItem('userId') || '1')
      });
      
      setIsCreateDemandeOpen(false);
      
      // Recharger les demandes
      loadDemandes();
    } catch (error) {
      console.error('Erreur lors de la création de la demande:', error);
      toast({
        title: "Erreur",
        description: "Une erreur est survenue lors de la création de la demande.",
        variant: "destructive",
      });
    }
  };

  // Fonctions de gestion des pièces jointes
  const loadAttachments = async (demandeId: string) => {
    try {
      const data = await demandeService.getAttachments(demandeId);
      setAttachments(data);
    } catch (error) {
      console.error('Erreur lors du chargement des pièces jointes:', error);
      toast({
        title: "Erreur",
        description: "Impossible de charger les pièces jointes.",
        variant: "destructive",
      });
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || !selectedDemande) return;

    setIsUploading(true);
    try {
      for (const file of Array.from(files)) {
        await demandeService.uploadAttachment(selectedDemande.id, file);
      }
      
      toast({
        title: "Fichiers uploadés",
        description: "Les fichiers ont été ajoutés avec succès.",
      });
      
      // Recharger les pièces jointes
      await loadAttachments(selectedDemande.id);
    } catch (error) {
      console.error('Erreur lors de l\'upload:', error);
      toast({
        title: "Erreur",
        description: "Erreur lors de l\'upload des fichiers.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDownloadAttachment = async (attachmentId: number) => {
    try {
      await demandeService.downloadAttachment(attachmentId);
      toast({
        title: "Téléchargement",
        description: "Le fichier a été téléchargé.",
      });
    } catch (error) {
      console.error('Erreur lors du téléchargement:', error);
      toast({
        title: "Erreur",
        description: "Erreur lors du téléchargement du fichier.",
        variant: "destructive",
      });
    }
  };

  const handleUpdateAttachment = async (attachmentId: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedDemande) return;

    try {
      await demandeService.updateAttachment(attachmentId, file);
      toast({
        title: "Fichier mis à jour",
        description: "Le fichier a été mis à jour avec succès.",
      });
      
      // Recharger les pièces jointes
      await loadAttachments(selectedDemande.id);
    } catch (error) {
      console.error('Erreur lors de la mise à jour:', error);
      toast({
        title: "Erreur",
        description: "Erreur lors de la mise à jour du fichier.",
        variant: "destructive",
      });
    } finally {
      if (updateFileInputRef.current) {
        updateFileInputRef.current.value = '';
      }
    }
  };

  const handleDeleteAttachment = async (attachmentId: number) => {
    if (!selectedDemande) return;
    
    try {
      await demandeService.deleteAttachment(attachmentId);
      toast({
        title: "Fichier supprimé",
        description: "Le fichier a été supprimé avec succès.",
      });
      
      // Recharger les pièces jointes
      await loadAttachments(selectedDemande.id);
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
      toast({
        title: "Erreur",
        description: "Erreur lors de la suppression du fichier.",
        variant: "destructive",
      });
    }
  };

  // Fonction pour supprimer une demande
  const handleDeleteDemande = async (demandeId: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette demande ? Cette action est irréversible.')) {
      return;
    }

    try {
      await demandeService.deleteDemande(demandeId);
      
      toast({
        title: "Demande supprimée",
        description: "La demande a été supprimée avec succès.",
      });
      
      // Recharger les demandes
      loadDemandes();
    } catch (error) {
      console.error('Erreur lors de la suppression de la demande:', error);
      toast({
        title: "Erreur",
        description: "Une erreur est survenue lors de la suppression de la demande.",
        variant: "destructive",
      });
    }
  };

  // Charger les pièces jointes quand une demande est sélectionnée
  React.useEffect(() => {
    if (selectedDemande && isDialogOpen) {
      loadAttachments(selectedDemande.id);
    }
  }, [selectedDemande, isDialogOpen]);

  const filteredDemandesEnCours = demandes.filter(demande => {
    // Filtrer par recherche
    const matchesSearch = demande.id.toLowerCase().includes(debouncedSearchQuery.toLowerCase()) ||
      demande.subject.toLowerCase().includes(debouncedSearchQuery.toLowerCase());
    
    // Filtrer par statut (demandes en cours)
    const isEnCours = demande.status === 'En attente' || demande.status === 'En cours';
    const matchesStatus = statusFilter === 'tous' || 
                          (statusFilter === 'pending' && demande.status === 'En attente') ||
                          (statusFilter === 'inProgress' && demande.status === 'En cours');
    
    return matchesSearch && matchesStatus && isEnCours;
  });

  const filteredDemandesHistorique = demandes.filter(demande => {
    // Filtrer par recherche
    const matchesSearch = demande.id.toLowerCase().includes(debouncedSearchQuery.toLowerCase()) ||
      demande.subject.toLowerCase().includes(debouncedSearchQuery.toLowerCase());
    
    // Filtrer par statut (pour l'historique, on s'intéresse aux demandes clôturées)
    const isTerminee = demande.status === 'Validée' || demande.status === 'Rejetée';
    const matchesStatus = statusFilter === 'tous' || 
                          (statusFilter === 'approved' && demande.status === 'Validée') ||
                          (statusFilter === 'rejected' && demande.status === 'Rejetée');
    
    return matchesSearch && matchesStatus && isTerminee;
  });

  if (loading) {
    return (
      <DashboardLayout title="Mes Demandes">
        <div className="flex justify-center items-center h-64">
          <div className="text-center">
            <RefreshCw className="animate-spin h-8 w-8 mx-auto mb-4" />
            <p>Chargement des demandes...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Mes Demandes">
      <div className="space-y-8">
        {/* 1.1 En-tête de la page */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative w-full sm:w-[300px]">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <Input 
                placeholder="Rechercher une demande..." 
                className="pl-10"
                value={searchQuery}
                onChange={handleSearch}
              />
            </div>
            <div className="w-full sm:w-auto">
              <Select onValueChange={handleStatusFilter} defaultValue="tous">
                <SelectTrigger className="w-full sm:w-[180px]">
                  <SelectValue placeholder="Filtrer par statut" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="tous">Tous les statuts</SelectItem>
                  <SelectItem value="pending">En attente</SelectItem>
                  <SelectItem value="inProgress">En cours</SelectItem>
                  <SelectItem value="approved">Acceptée</SelectItem>
                  <SelectItem value="rejected">Refusée</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <Dialog open={isCreateDemandeOpen} onOpenChange={setIsCreateDemandeOpen}>
            <DialogTrigger asChild>
              <Button className="w-full sm:w-auto">
                <Plus size={16} className="mr-2" />
                Nouvelle Demande
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Nouvelle demande</DialogTitle>
                <DialogDescription>
                  Créez une nouvelle demande qui sera traitée par l'administration.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="subject">Sujet de la demande</Label>
                  <Input 
                    id="subject" 
                    placeholder="Sujet de la demande" 
                    value={newDemande.subject}
                    onChange={(e) => setNewDemande({...newDemande, subject: e.target.value})}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea 
                    id="description" 
                    placeholder="Description détaillée de votre demande..." 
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

        {/* 1.2 Tableau des demandes en cours */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-medium">Demandes en cours</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[120px]">ID Demande</TableHead>
                    <TableHead>Objet</TableHead>
                    <TableHead className="w-[120px]">Date soumission</TableHead>
                    <TableHead className="w-[120px]">Statut</TableHead>
                    <TableHead className="w-[120px]">Dernière MàJ</TableHead>
                    <TableHead className="w-[100px] text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDemandesEnCours.length > 0 ? (
                    filteredDemandesEnCours.map((demande) => (
                      <TableRow key={demande.id} className="hover:bg-muted/50">
                        <TableCell className="font-medium">{demande.id}</TableCell>
                        <TableCell>{demande.subject}</TableCell>
                        <TableCell>{formatDate(demande.submission_date)}</TableCell>
                        <TableCell>
                          <Badge 
                            variant="outline" 
                            className={cn(
                              "font-normal", 
                              statusConfig[demande.status].color
                            )}
                          >
                            {statusConfig[demande.status].label}
                          </Badge>
                        </TableCell>
                        <TableCell>{formatDate(demande.last_update)}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end space-x-1">
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              onClick={() => handleViewDetails(demande)}
                            >
                              <Eye size={16} />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              onClick={() => handleDeleteDemande(demande.id)}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 size={16} />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-4 text-muted-foreground">
                        Aucune demande en cours correspondant aux critères.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* 1.3 Section "Historique des Demandes" */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-medium">Historique des Demandes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[120px]">ID Demande</TableHead>
                    <TableHead>Objet</TableHead>
                    <TableHead className="w-[120px]">Date soumission</TableHead>
                    <TableHead className="w-[120px]">Statut</TableHead>
                    <TableHead className="w-[120px]">Dernière MàJ</TableHead>
                    <TableHead className="w-[140px] text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDemandesHistorique.length > 0 ? (
                    filteredDemandesHistorique.map((demande) => (
                      <TableRow key={demande.id} className="hover:bg-muted/50">
                        <TableCell className="font-medium">{demande.id}</TableCell>
                        <TableCell>{demande.subject}</TableCell>
                        <TableCell>{formatDate(demande.submission_date)}</TableCell>
                        <TableCell>
                          <Badge 
                            variant="outline" 
                            className={cn(
                              "font-normal", 
                              statusConfig[demande.status].color
                            )}
                          >
                            {statusConfig[demande.status].label}
                          </Badge>
                        </TableCell>
                        <TableCell>{formatDate(demande.last_update)}</TableCell>
                        <TableCell className="text-right space-x-1">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => handleViewDetails(demande)}
                          >
                            <Eye size={16} />
                          </Button>
                          {demande.status === 'Validée' && (
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              onClick={() => handleDownloadJustificatif(demande.id)}
                            >
                              <Download size={16} />
                            </Button>
                          )}
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => handleRelaunchDemande(demande)}
                          >
                            <RefreshCw size={16} />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-4 text-muted-foreground">
                        Aucune demande dans l'historique correspondant aux critères.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>

            <div className="mt-4">
              <Pagination>
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious href="#" />
                  </PaginationItem>
                  <PaginationItem>
                    <PaginationLink href="#" isActive>1</PaginationLink>
                  </PaginationItem>
                  <PaginationItem>
                    <PaginationLink href="#">2</PaginationLink>
                  </PaginationItem>
                  <PaginationItem>
                    <PaginationLink href="#">3</PaginationLink>
                  </PaginationItem>
                  <PaginationItem>
                    <PaginationNext href="#" />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Modal de détails */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Détails de la demande {selectedDemande?.id}</DialogTitle>
            <DialogDescription>
              {selectedDemande?.subject}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium mb-1">Date de soumission</p>
                <p className="text-sm text-muted-foreground">{selectedDemande && formatDate(selectedDemande.submission_date)}</p>
              </div>
              <div>
                <p className="text-sm font-medium mb-1">Dernière mise à jour</p>
                <p className="text-sm text-muted-foreground">{selectedDemande && formatDate(selectedDemande.last_update)}</p>
              </div>
            </div>
            <div>
              <p className="text-sm font-medium mb-1">Statut</p>
              {selectedDemande && (
                <Badge 
                  variant="outline" 
                  className={cn(
                    "font-normal", 
                    statusConfig[selectedDemande.status].color
                  )}
                >
                  {statusConfig[selectedDemande.status].label}
                </Badge>
              )}
            </div>
            <div>
              <p className="text-sm font-medium mb-1">Description</p>
              <p className="text-sm text-muted-foreground">{selectedDemande?.description}</p>
            </div>
            
            {/* Section Pièces jointes */}
            <div className="border-t pt-4">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-sm font-medium">Pièces jointes</h4>
                <div className="flex gap-2">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    className="hidden"
                    multiple
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.txt"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                  >
                    <Paperclip size={16} className="mr-2" />
                    {isUploading ? 'Upload...' : 'Ajouter'}
                  </Button>
                </div>
              </div>
              
              {attachments.length > 0 ? (
                <div className="space-y-2">
                  {attachments.map((attachment) => (
                    <div key={attachment.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <Paperclip size={16} className="text-muted-foreground" />
                        <div>
                          <p className="text-sm font-medium">{attachment.file_name}</p>
                          <p className="text-xs text-muted-foreground">
                            {(attachment.file_size / 1024).toFixed(1)} KB • 
                            Ajouté le {formatDate(attachment.uploaded_at)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDownloadAttachment(attachment.id)}
                        >
                          <Download size={16} />
                        </Button>
                        <input
                          type="file"
                          ref={updateFileInputRef}
                          onChange={(e) => handleUpdateAttachment(attachment.id, e)}
                          className="hidden"
                          accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.txt"
                        />
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => updateFileInputRef.current?.click()}
                          title="Mettre à jour le fichier"
                        >
                          <RefreshCw size={16} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteAttachment(attachment.id)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 size={16} />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Paperclip size={24} className="mx-auto mb-2 opacity-50" />
                  <p className="text-sm">Aucune pièce jointe</p>
                </div>
              )}
            </div>
          </div>
          <DialogFooter className="sm:justify-start">
            {selectedDemande?.status === 'Validée' && (
              <Button 
                variant="outline" 
                onClick={() => selectedDemande && handleDownloadJustificatif(selectedDemande.id)}
                className="mr-2"
              >
                <Download size={16} className="mr-2" />
                Télécharger le justificatif
              </Button>
            )}
            <Button 
              variant="ghost" 
              onClick={() => selectedDemande && handleRelaunchDemande(selectedDemande)}
            >
              <RefreshCw size={16} className="mr-2" />
              Relancer cette demande
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default MesDemandes;
