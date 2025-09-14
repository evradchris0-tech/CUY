
import React, { useState, useEffect } from 'react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CollaborationService, Collaboration as CollaborationType } from '@/services/collaboration.service';
import { MessageService, Message as MessageType, SendMessageData } from '@/services/message.service';
import { userService, User } from '@/services/user.service';
import webSocketService from '@/services/websocket.service';
import { useToast } from '@/hooks/use-toast';
import { useDebounce } from '@/hooks/use-debounce';
import {
  Search,
  Plus,
  Filter,
  FileText,
  Image as ImageIcon,
  Download,
  Share2,
  Trash2,
  MessageSquare,
  Users,
  UserPlus,
  PaperclipIcon,
  SmileIcon,
  SendIcon,
  File,
  Paperclip,
  Smile,
  Send,
  MoreVertical,
  Pin,
  Star,
  BellOff,
  Archive,
  Video,
  User as UserIcon,
  UserCircle
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import RecentCollaboration from '@/components/dashboard/RecentCollaboration';

// Types pour les données
interface Conversation {
  id: string;
  name: string;
  avatar: string;
  lastMessage: string;
  timestamp: string;
  unread: number;
}

interface SharedFile {
  id: string;
  name: string;
  type: 'pdf' | 'doc' | 'image' | 'video' | 'excel' | 'other';
  date: string;
  addedBy: string;
  size: string;
  task?: string;
}

interface TeamGroup {
  id: string;
  name: string;
  members: number;
  task: string;
  lastActivity: string;
}

// Données fictives pour la démo (conservées pour les fichiers partagés et groupes)
const sharedFiles: SharedFile[] = [
  {
    id: 'file1',
    name: 'Plan_Urbanisme_2023.pdf',
    type: 'pdf',
    date: '25/04/2023',
    addedBy: 'Marie Kouam',
    size: '2.5 MB',
    task: 'Projet Urbanisme Est',
  },
  {
    id: 'file2',
    name: 'Photos_Site_Construction.zip',
    type: 'image',
    date: '23/04/2023',
    addedBy: 'Thomas Mbola',
    size: '15.8 MB',
    task: 'Inspection chantier',
  },
  {
    id: 'file3',
    name: 'Rapport_Trimestriel.docx',
    type: 'doc',
    date: '20/04/2023',
    addedBy: 'Paul Biya',
    size: '1.2 MB',
    task: 'Reporting Q1',
  },
  {
    id: 'file4',
    name: 'Budget_Projets_2023.xlsx',
    type: 'excel',
    date: '18/04/2023',
    addedBy: 'Sophie Ndongo',
    size: '3.7 MB',
    task: 'Planning financier',
  },
  {
    id: 'file5',
    name: 'Presentation_Concertation.pptx',
    type: 'doc',
    date: '15/04/2023',
    addedBy: 'Vous',
    size: '5.1 MB',
    task: 'Réunion publique',
  },
  {
    id: 'file6',
    name: 'Video_Drone_Chantier.mp4',
    type: 'video',
    date: '10/04/2023',
    addedBy: 'Thomas Mbola',
    size: '85.3 MB',
    task: 'Suivi chantier',
  },
];

const teamGroups: TeamGroup[] = [
  {
    id: 'group1',
    name: 'Équipe Urbanisme',
    members: 5,
    task: 'Plan d\'aménagement 2023',
    lastActivity: 'Il y a 2 heures',
  },
  {
    id: 'group2',
    name: 'Projet Voirie Est',
    members: 8,
    task: 'Réfection réseau routier',
    lastActivity: 'Aujourd\'hui, 10:15',
  },
  {
    id: 'group3',
    name: 'Commission Permis',
    members: 4,
    task: 'Étude des permis de construire',
    lastActivity: 'Hier, 16:30',
  },
  {
    id: 'group4',
    name: 'Développement Durable',
    members: 6,
    task: 'Projet espaces verts',
    lastActivity: 'Il y a 3 jours',
  },
];

// Composant principal
const Collaboration = () => {
  const [activeConversation, setActiveConversation] = useState<string | null>(null);
  const [messageInput, setMessageInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearchQuery = useDebounce(searchQuery, 300);
  const [fileFilter, setFileFilter] = useState('tous');
  const [collaborations, setCollaborations] = useState<CollaborationType[]>([]);
  const [messages, setMessages] = useState<MessageType[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sendingMessage, setSendingMessage] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  
  // États pour la discussion privée
  const [isPrivateDialogOpen, setIsPrivateDialogOpen] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [userSearch, setUserSearch] = useState('');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  
  // États pour l'ajout de membre
  const [isAddMemberDialogOpen, setIsAddMemberDialogOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<User | null>(null);
  const [memberSearch, setMemberSearch] = useState('');
  const [filteredMembers, setFilteredMembers] = useState<User[]>([]);
  const [showMemberDropdown, setShowMemberDropdown] = useState(false);
  
  // État pour la suppression de discussion
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  
  // États pour la création de discussion avancée
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [discussionName, setDiscussionName] = useState('');
  const [discussionDescription, setDiscussionDescription] = useState('');
  const [discussionType, setDiscussionType] = useState<'group' | 'private' | 'service'>('group');
  const [discussionVisibility, setDiscussionVisibility] = useState<'public' | 'service' | 'private'>('public');
  const [invitedUsers, setInvitedUsers] = useState<User[]>([]);
  const [inviteSearch, setInviteSearch] = useState('');
  const [filteredInviteUsers, setFilteredInviteUsers] = useState<User[]>([]);
  const [showInviteDropdown, setShowInviteDropdown] = useState(false);
  
  const { toast } = useToast();

  const collaborationService = new CollaborationService();
  const messageService = new MessageService();

  // Load collaborations from service
  const loadCollaborations = async () => {
    try {
      setLoading(true);
      const userCollabs = await collaborationService.getUserCollaborations();
      setCollaborations(userCollabs);
    } catch (error) {
      console.error('Erreur lors du chargement des collaborations:', error);
      toast({
        title: "Erreur",
        description: "Impossible de charger les conversations. Vérifiez votre connexion.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async (collaborationId: string) => {
    try {
      setLoadingMessages(true);
      const collabMessages = await messageService.getMessages(parseInt(collaborationId));
      setMessages(collabMessages);
    } catch (error) {
      console.error('Erreur lors du chargement des messages:', error);
      toast({
        title: "Erreur",
        description: "Impossible de charger les messages de cette conversation.",
        variant: "destructive"
      });
      setMessages([]);
    } finally {
      setLoadingMessages(false);
    }
  };

  const handleSendMessage = async () => {
    if ((!messageInput.trim() && !selectedFile) || !activeConversation || sendingMessage) return;

    try {
      setSendingMessage(true);
      
      const messageData: SendMessageData = {
        content: messageInput.trim(),
        message_type: selectedFile ? 'file' : 'text' as 'text' | 'file' | 'image',
        file: selectedFile || undefined
      };

      await messageService.sendMessage(
        parseInt(activeConversation),
        messageData
      );

      setMessageInput('');
      setSelectedFile(null);
      
      // Le nouveau message sera automatiquement ajouté via WebSocket
      
      toast({
        title: "Message envoyé",
        description: "Votre message a été envoyé avec succès",
      });
    } catch (error) {
      console.error('Erreur lors de l\'envoi du message:', error);
      toast({
        title: "Erreur",
        description: "Impossible d'envoyer le message",
        variant: "destructive"
      });
    } finally {
      setSendingMessage(false);
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  // TODO: Implement collaboration creation
  const handleCreateCollaboration = async () => {
      setIsCreateDialogOpen(true);
    };

    const handleCreateAdvancedDiscussion = async () => {
      if (!discussionName.trim()) {
        toast({
          title: "Erreur",
          description: "Veuillez saisir un nom pour la discussion",
          variant: "destructive"
        });
        return;
      }

      // Validation des restrictions selon le type
      if (discussionType === 'private' && invitedUsers.length === 0) {
        toast({
          title: "Erreur",
          description: "Veuillez inviter au moins un utilisateur pour une discussion privée",
          variant: "destructive"
        });
        return;
      }

      if (discussionType === 'service' && discussionVisibility !== 'service') {
        toast({
          title: "Erreur",
          description: "Une discussion de service doit avoir une visibilité 'service'",
          variant: "destructive"
        });
        return;
      }

      try {
        const collaborationData = {
          name: discussionName,
          description: discussionDescription,
          type: discussionType,
          visibility: discussionVisibility,
          invited_users: invitedUsers.map(user => user.id)
        };

        const newCollaboration = await collaborationService.createCollaboration(collaborationData);
        
        // Recharger la liste des collaborations
        await loadCollaborations();
        
        // Sélectionner la nouvelle collaboration
        setActiveConversation(newCollaboration.id.toString());
        
        // Réinitialiser le formulaire
        setIsCreateDialogOpen(false);
        setDiscussionName('');
        setDiscussionDescription('');
        setDiscussionType('group');
        setDiscussionVisibility('public');
        setInvitedUsers([]);
        setInviteSearch('');
        
        toast({
          title: "Succès",
          description: `Discussion ${discussionType} créée avec succès`,
        });
      } catch (error) {
        console.error('Erreur création discussion:', error);
        toast({
          title: "Erreur",
          description: "Impossible de créer la discussion",
          variant: "destructive"
        });
      }
    };

    const handleAddInvitedUser = (user: User) => {
      if (!invitedUsers.some(invited => invited.id === user.id)) {
        setInvitedUsers([...invitedUsers, user]);
      }
      setInviteSearch('');
      setShowInviteDropdown(false);
    };

    const handleRemoveInvitedUser = (userId: number) => {
      setInvitedUsers(invitedUsers.filter(user => user.id !== userId));
    };

    // Charger la liste des utilisateurs
    const loadUsers = async () => {
      try {
        const userData = await userService.getAllUsers();
        setUsers(userData);
      } catch (error) {
        console.error('Erreur lors du chargement des utilisateurs:', error);
        toast({
          title: "Erreur",
          description: "Impossible de charger la liste des utilisateurs.",
          variant: "destructive"
        });
      }
    };

    // Gérer la sélection d'un utilisateur
    const handleUserSelect = (user: User) => {
      setSelectedUser(user);
      setUserSearch(user.name);
      setShowUserDropdown(false);
    };

    // Créer une discussion privée avec un utilisateur
    const handleCreatePrivateDiscussion = async () => {
      if (!selectedUser) {
        toast({
          title: "Erreur",
          description: "Veuillez sélectionner un utilisateur",
          variant: "destructive"
        });
        return;
      }

      try {
        const newCollaboration = await collaborationService.createCollaboration({
          name: `Discussion avec ${selectedUser.name}`,
          description: `Discussion privée avec ${selectedUser.name}`,
          type: 'private',
          visibility: 'private',
          invited_users: [selectedUser.id]
        });
        
        // Recharger la liste des collaborations
        await loadCollaborations();
        
        // Sélectionner la nouvelle collaboration
        setActiveConversation(newCollaboration.id.toString());
        
        // Fermer le dialogue et réinitialiser
        setIsPrivateDialogOpen(false);
        setSelectedUser(null);
        setUserSearch('');
        
        toast({
          title: "Succès",
          description: `Discussion privée créée avec ${selectedUser.name}`,
        });
      } catch (error) {
        console.error('Erreur création discussion privée:', error);
        toast({
          title: "Erreur",
          description: "Impossible de créer la discussion privée",
          variant: "destructive"
        });
      }
    };

    // Gérer la sélection d'un membre
    const handleMemberSelect = (user: User) => {
      setSelectedMember(user);
      setMemberSearch(user.name);
      setShowMemberDropdown(false);
    };

    // Ajouter un membre à la collaboration
    const handleAddMember = async () => {
      if (!selectedMember || !activeConversation) {
        toast({
          title: "Erreur",
          description: "Veuillez sélectionner un utilisateur",
          variant: "destructive"
        });
        return;
      }

      try {
        await collaborationService.addMember(parseInt(activeConversation), {
          user_id: selectedMember.id,
          role: 'member'
        });
        
        // Fermer le dialogue et réinitialiser
        setIsAddMemberDialogOpen(false);
        setSelectedMember(null);
        setMemberSearch('');
        
        toast({
          title: "Succès",
          description: `${selectedMember.name} a été ajouté à la collaboration`,
        });
      } catch (error) {
        toast({
          title: "Erreur",
          description: "Impossible d'ajouter le membre",
          variant: "destructive"
        });
      }
    };

    const handleDeleteCollaboration = async () => {
      if (!activeConversation) return;

      try {
        await collaborationService.deleteCollaboration(parseInt(activeConversation));
        
        // Fermer le dialogue
        setIsDeleteDialogOpen(false);
        
        // Recharger les collaborations
        await loadCollaborations();
        
        // Réinitialiser la conversation active
        setActiveConversation(null);
        
        toast({
          title: "Succès",
          description: "La discussion a été supprimée avec succès",
        });
      } catch (error) {
        toast({
          title: "Erreur",
          description: "Impossible de supprimer la discussion",
          variant: "destructive"
        });
      }
    };

    const handleOpenDeleteDialog = () => {
      setIsDeleteDialogOpen(true);
    };

  // Charger les collaborations au montage du composant et initialiser WebSocket
  useEffect(() => {
    loadCollaborations();
    
    // S'assurer que WebSocket est connecté
    if (!webSocketService.isSocketConnected()) {
      webSocketService.connect();
    }
    
    // Écouter les nouveaux messages avec gestion d'erreur
    const handleNewMessage = (newMessage: MessageType) => {
      console.log('💬 Nouveau message reçu:', newMessage);
      try {
        // Vérifier si le message appartient à la conversation active
        if (activeConversation && newMessage.collaboration_id === parseInt(activeConversation)) {
          setMessages(prevMessages => {
            // Éviter les doublons
            const messageExists = prevMessages.some(msg => msg.id === newMessage.id);
            if (!messageExists) {
              return [...prevMessages, newMessage];
            }
            return prevMessages;
          });
        }
      } catch (error) {
        console.error('Erreur lors du traitement du nouveau message:', error);
      }
    };
    
    // Écouter les mises à jour de collaboration avec gestion d'erreur
    const handleCollaborationUpdate = (data: any) => {
      console.log('🤝 Mise à jour de collaboration reçue:', data);
      try {
        if (data.type === 'collaboration-created' || data.type === 'collaboration-updated' || data.type === 'collaboration-deleted' || data.type === 'member-added' || data.type === 'member-removed') {
          loadCollaborations();
        }
      } catch (error) {
        console.error('Erreur lors du traitement de la mise à jour de collaboration:', error);
      }
    };
    
    webSocketService.onNewMessage(handleNewMessage);
    webSocketService.onCollaborationUpdate(handleCollaborationUpdate);
    
    // Nettoyage lors du démontage
    return () => {
      webSocketService.offNewMessage();
      webSocketService.offCollaborationUpdate();
    };
  }, [activeConversation]);

  // Charger les messages quand une collaboration est sélectionnée
  useEffect(() => {
    if (activeConversation) {
      loadMessages(activeConversation);
      
      // S'assurer que WebSocket est connecté avant de rejoindre
      if (!webSocketService.isSocketConnected()) {
        webSocketService.connect();
        // Attendre un peu que la connexion s'établisse
        setTimeout(() => {
          webSocketService.joinCollaboration(activeConversation);
        }, 1000);
      } else {
        // Rejoindre la salle WebSocket pour cette collaboration
        webSocketService.joinCollaboration(activeConversation);
      }
      
      console.log(`🚪 Rejoint la collaboration: ${activeConversation}`);
    }
    
    // Quitter la salle précédente si elle existe
    return () => {
      if (activeConversation) {
        webSocketService.leaveCollaboration(activeConversation);
        console.log(`🚪 Quitté la collaboration: ${activeConversation}`);
      }
    };
  }, [activeConversation]);

  // Charger les utilisateurs pour les discussions privées
  useEffect(() => {
    loadUsers();
  }, []);

  // Filtrer les utilisateurs selon la recherche
  useEffect(() => {
    if (userSearch.trim()) {
      const filtered = users.filter(user => 
        user.name.toLowerCase().includes(userSearch.toLowerCase()) ||
        user.email.toLowerCase().includes(userSearch.toLowerCase())
      );
      setFilteredUsers(filtered);
      setShowUserDropdown(true);
    } else {
      setFilteredUsers([]);
      setShowUserDropdown(false);
    }
  }, [userSearch, users]);

  // Filtrer les membres selon la recherche
  useEffect(() => {
    if (memberSearch.trim()) {
      const filtered = users.filter(user => 
        user.name.toLowerCase().includes(memberSearch.toLowerCase()) ||
        user.email.toLowerCase().includes(memberSearch.toLowerCase())
      );
      setFilteredMembers(filtered);
      setShowMemberDropdown(true);
    } else {
      setFilteredMembers([]);
      setShowMemberDropdown(false);
    }
  }, [memberSearch, users]);

  // Filtrer les utilisateurs pour invitation selon la recherche
  useEffect(() => {
    if (inviteSearch.trim()) {
      const filtered = users.filter(user => 
        !invitedUsers.some(invited => invited.id === user.id) &&
        (user.name.toLowerCase().includes(inviteSearch.toLowerCase()) ||
         user.email.toLowerCase().includes(inviteSearch.toLowerCase()))
      );
      setFilteredInviteUsers(filtered);
      setShowInviteDropdown(true);
    } else {
      setFilteredInviteUsers([]);
      setShowInviteDropdown(false);
    }
  }, [inviteSearch, users, invitedUsers]);

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'pdf':
        return <FileText className="text-red-500" />;
      case 'doc':
        return <FileText className="text-blue-500" />;
      case 'image':
        return <ImageIcon className="text-green-500" />;
      case 'video':
        return <Video className="text-purple-500" />;
      case 'excel':
        return <FileText className="text-green-500" />;
      default:
        return <File className="text-gray-500" />;
    }
  };

  const filteredFiles = sharedFiles.filter(file => {
    if (fileFilter === 'tous') return true;
    return file.type === fileFilter;
  });

  return (
    <DashboardLayout title="Collaboration">
      <div className="space-y-6">
        {/* 1. En-tête de la page */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <h1 className="text-2xl font-bold">Collaboration</h1>
          <div className="flex gap-2 w-full sm:w-auto">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Rechercher..."
                className="pl-8 w-full"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Button onClick={handleCreateCollaboration}>
              <MessageSquare className="mr-2 h-4 w-4" />
              Créer une discussion
            </Button>
            <Button variant="outline" onClick={() => setIsPrivateDialogOpen(true)}>
              <UserPlus className="mr-2 h-4 w-4" />
              Discussion privée
            </Button>
          </div>
        </div>

        {/* Onglets de navigation */}
        <Tabs defaultValue="messagerie">
          <TabsList className="mb-4">
            <TabsTrigger value="messagerie">Messagerie interne</TabsTrigger>
            <TabsTrigger value="fichiers">Fichiers partagés</TabsTrigger>
            <TabsTrigger value="groupes">Groupes & Équipes</TabsTrigger>
          </TabsList>

          {/* 2. Section "Messagerie interne" */}
          <TabsContent value="messagerie" className="space-y-4">
            {loading ? (
              <div className="flex justify-center items-center h-[400px]">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
                  <p>Chargement des collaborations...</p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* 2.1 Liste des conversations */}
                <Card className="lg:col-span-1">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">Collaborations</CardTitle>
                      <Button variant="ghost" size="icon">
                        <Search className="h-4 w-4" />
                      </Button>
                    </div>
                    <Input
                      placeholder="Rechercher une collaboration..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="mt-2"
                    />
                  </CardHeader>
                  <CardContent className="p-0">
                    <div className="space-y-1 max-h-[480px] overflow-y-auto">
                      {collaborations.length === 0 ? (
                        <div className="p-6 text-center text-muted-foreground">
                          <MessageSquare className="h-12 w-12 mx-auto mb-3 opacity-50" />
                          <p className="text-sm">Aucune collaboration trouvée</p>
                          <p className="text-xs mt-1">Créez votre première discussion pour commencer</p>
                        </div>
                      ) : (
                        (() => {
                          const filteredCollabs = collaborations.filter(collab => 
                            collab.name.toLowerCase().includes(debouncedSearchQuery.toLowerCase()) ||
                            (collab.description || '').toLowerCase().includes(debouncedSearchQuery.toLowerCase())
                          );
                          
                          if (filteredCollabs.length === 0) {
                            return (
                              <div className="p-6 text-center text-muted-foreground">
                                <Search className="h-12 w-12 mx-auto mb-3 opacity-50" />
                                <p className="text-sm">Aucun résultat pour "{debouncedSearchQuery}"</p>
                                <p className="text-xs mt-1">Essayez avec d'autres mots-clés</p>
                              </div>
                            );
                          }
                          
                          return filteredCollabs.map((collab) => (
                        <div
                          key={collab.id}
                          className={cn(
                            "flex items-center gap-3 p-3 cursor-pointer hover:bg-muted/50 transition-colors",
                            activeConversation === collab.id.toString() && "bg-muted"
                          )}
                          onClick={() => setActiveConversation(collab.id.toString())}
                        >
                          <Avatar className="h-10 w-10">
                            <div className="w-full h-full bg-primary/10 flex items-center justify-center">
                              <Users className="h-5 w-5 text-primary" />
                            </div>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <p className="font-medium truncate">{collab.name}</p>
                              <span className="text-xs text-muted-foreground">
                                {new Date(collab.updated_at).toLocaleDateString()}
                              </span>
                            </div>
                            <p className="text-sm text-muted-foreground truncate">{collab.description}</p>
                          </div>
                          <Badge variant="secondary" className="ml-2">
                            {collab.member_count} membre{collab.member_count > 1 ? 's' : ''}
                          </Badge>
                        </div>
                      ));
                        })()
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* 2.2 Fenêtre de conversation */}
                <Card className="lg:col-span-2">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <div className="w-full h-full bg-primary/10 flex items-center justify-center">
                            <Users className="h-4 w-4 text-primary" />
                          </div>
                        </Avatar>
                        <div>
                          <CardTitle className="text-lg">
                            {activeConversation ? 
                              collaborations.find(c => c.id.toString() === activeConversation)?.name || 'Collaboration'
                              : 'Sélectionnez une collaboration'
                            }
                          </CardTitle>
                          <p className="text-sm text-muted-foreground">
                            {activeConversation ? 
                              `${collaborations.find(c => c.id.toString() === activeConversation)?.members?.length || 0} membres`
                              : ''
                            }
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => setIsAddMemberDialogOpen(true)}>
                          <UserPlus className="mr-2 h-4 w-4" />
                          Ajouter
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" title="Options">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={handleOpenDeleteDialog} className="text-red-600">
                              <Trash2 className="mr-2 h-4 w-4" />
                              Supprimer la discussion
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-0">
                    {activeConversation ? (
                      <>
                        {/* Zone des messages */}
                        <div className="h-[400px] overflow-y-auto p-4 space-y-4">
                          {loadingMessages ? (
                            <div className="flex justify-center items-center h-full">
                              <div className="text-center">
                                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto mb-2"></div>
                                <p className="text-sm text-muted-foreground">Chargement des messages...</p>
                              </div>
                            </div>
                          ) : messages.length === 0 ? (
                            <div className="flex justify-center items-center h-full text-muted-foreground">
                              <div className="text-center">
                                <MessageSquare className="h-12 w-12 mx-auto mb-3 opacity-50" />
                                <p className="text-sm">Aucun message dans cette conversation</p>
                                <p className="text-xs mt-1">Soyez le premier à envoyer un message</p>
                              </div>
                            </div>
                          ) : (
                            messages.map((message) => {
                            const isCurrentUser = message.sender_id === parseInt(localStorage.getItem('userId') || '0');
                            return (
                              <div
                                key={message.id}
                                className={cn(
                                  "flex gap-3 max-w-[80%]",
                                  isCurrentUser ? "ml-auto flex-row-reverse" : ""
                                )}
                              >
                                <Avatar className="h-8 w-8 mt-1 flex-shrink-0">
                                  <UserCircle className="h-8 w-8 text-gray-400" />
                                </Avatar>
                                <div className={cn("flex-1", isCurrentUser ? "text-right" : "")}>
                                  {!isCurrentUser && (
                                    <div className="text-xs text-muted-foreground mb-1 font-medium">
                                      {message.sender_name || `Utilisateur ${message.sender_id}`}
                                    </div>
                                  )}
                                  <div className={cn(
                                    "rounded-lg p-3 inline-block max-w-full",
                                    isCurrentUser
                                      ? "bg-primary text-primary-foreground" 
                                      : "bg-muted"
                                  )}>
                                    <p className="break-words">{message.content}</p>
                                    {(message.file_url || message.file_name) && (
                                      <div className="mt-2 p-2 bg-background/10 rounded border">
                                        <div className="flex items-center gap-2">
                                          <Paperclip className="h-4 w-4" />
                                          <span className="text-sm">
                                            {message.file_name || message.file_url?.split('/').pop() || 'Fichier'}
                                          </span>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                  <div className={cn(
                                    "flex items-center gap-2 mt-1 text-xs text-muted-foreground",
                                    isCurrentUser ? "justify-end" : ""
                                  )}>
                                    <span>{new Date(message.created_at).toLocaleTimeString()}</span>
                                    {isCurrentUser && (
                                      <span className="text-xs">Vous</span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            );
                          })
                          )}
                        </div>

                        {/* Zone de saisie */}
                        <div className="border-t p-3">
                          {selectedFile && (
                            <div className="mb-2 p-2 bg-muted rounded flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <Paperclip className="h-4 w-4" />
                                <span className="text-sm">{selectedFile.name}</span>
                              </div>
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                onClick={() => setSelectedFile(null)}
                              >
                                ×
                              </Button>
                            </div>
                          )}
                          <div className="flex gap-2">
                            <input
                              type="file"
                              id="file-input"
                              className="hidden"
                              onChange={handleFileSelect}
                            />
                            <Button 
                              variant="outline" 
                              size="icon" 
                              title="Joindre un fichier"
                              onClick={() => document.getElementById('file-input')?.click()}
                            >
                              <Paperclip className="h-4 w-4" />
                            </Button>
                            <Button variant="outline" size="icon" title="Emoji">
                              <Smile className="h-4 w-4" />
                            </Button>
                            <Input
                              placeholder="Tapez votre message..."
                              value={messageInput}
                              onChange={(e) => setMessageInput(e.target.value)}
                              className="flex-1"
                              onKeyPress={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                  e.preventDefault();
                                  handleSendMessage();
                                }
                              }}
                            />
                            <Button 
                              onClick={handleSendMessage} 
                              disabled={(!messageInput.trim() && !selectedFile) || sendingMessage}
                            >
                              {sendingMessage ? (
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current" />
                              ) : (
                                <Send className="h-4 w-4" />
                              )}
                            </Button>
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="h-[400px] flex items-center justify-center text-muted-foreground">
                        <div className="text-center">
                          <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
                          <p>Sélectionnez une collaboration pour commencer à discuter</p>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}
          </TabsContent>

          {/* 3. Section "Partage de fichiers" */}
          <TabsContent value="fichiers" className="space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div className="flex gap-2">
                <Select onValueChange={setFileFilter} defaultValue="tous">
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Type de fichier" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="tous">Tous les fichiers</SelectItem>
                    <SelectItem value="pdf">PDF</SelectItem>
                    <SelectItem value="doc">Documents</SelectItem>
                    <SelectItem value="image">Images</SelectItem>
                    <SelectItem value="video">Vidéos</SelectItem>
                    <SelectItem value="excel">Tableurs</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline">
                  <Filter className="mr-2 h-4 w-4" />
                  Plus de filtres
                </Button>
              </div>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Ajouter un fichier
              </Button>
            </div>

            {/* 3.1 Tableau des fichiers partagés */}
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nom du fichier</TableHead>
                      <TableHead>Tâche associée</TableHead>
                      <TableHead>Date d'ajout</TableHead>
                      <TableHead>Ajouté par</TableHead>
                      <TableHead>Taille</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredFiles.map((file) => (
                      <TableRow key={file.id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {getFileIcon(file.type)}
                            <span>{file.name}</span>
                          </div>
                        </TableCell>
                        <TableCell>{file.task}</TableCell>
                        <TableCell>{file.date}</TableCell>
                        <TableCell>{file.addedBy}</TableCell>
                        <TableCell>{file.size}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Button variant="ghost" size="icon" title="Télécharger">
                              <Download className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" title="Partager">
                              <Share2 className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" title="Supprimer">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* 4. Section "Groupes & Équipes" */}
          <TabsContent value="groupes" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">Mes équipes</h2>
              <Button>
                <UserPlus className="mr-2 h-4 w-4" />
                Créer un groupe
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {teamGroups.map((group) => (
                <Card key={group.id} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg">{group.name}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{group.members} membres</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm truncate">{group.task}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <p className="text-xs text-muted-foreground">Dernière activité: {group.lastActivity}</p>
                      </div>
                      <div className="pt-2">
                        <Button variant="outline" className="w-full">
                          <MessageSquare className="mr-2 h-4 w-4" />
                          Rejoindre la discussion
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>

        {/* 5. Section "Activité récente" */}
        <div className="mt-8">
          <h2 className="text-xl font-semibold mb-4">Activité récente</h2>
          <RecentCollaboration />
        </div>
      </div>

      {/* Dialogue pour créer une discussion privée */}
      <Dialog open={isPrivateDialogOpen} onOpenChange={setIsPrivateDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Créer une discussion privée</DialogTitle>
            <DialogDescription>
              Sélectionnez un utilisateur pour commencer une discussion privée.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="relative">
              <Input
                placeholder="Rechercher un utilisateur..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="w-full"
              />
              
              {/* Dropdown des utilisateurs */}
              {showUserDropdown && filteredUsers.length > 0 && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-y-auto">
                  {filteredUsers.map((user) => (
                    <div
                      key={user.id}
                      className="flex items-center gap-3 p-3 hover:bg-gray-50 cursor-pointer"
                      onClick={() => handleUserSelect(user)}
                    >
                      <Avatar className="h-8 w-8">
                        <div className="w-full h-full bg-primary/10 flex items-center justify-center">
                          <UserIcon className="h-4 w-4 text-primary" />
                        </div>
                      </Avatar>
                      <div className="flex-1">
                        <p className="font-medium text-sm">{user.name}</p>
                        <p className="text-xs text-gray-500">{user.email}</p>
                        {user.service_name && (
                          <p className="text-xs text-gray-400">{user.service_name}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            {selectedUser && (
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-md">
                <Avatar className="h-10 w-10">
                  <div className="w-full h-full bg-primary/10 flex items-center justify-center">
                    <UserIcon className="h-5 w-5 text-primary" />
                  </div>
                </Avatar>
                <div className="flex-1">
                  <p className="font-medium">{selectedUser.name}</p>
                  <p className="text-sm text-gray-500">{selectedUser.email}</p>
                  {selectedUser.service_name && (
                    <p className="text-sm text-gray-400">{selectedUser.service_name}</p>
                  )}
                </div>
              </div>
            )}
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setIsPrivateDialogOpen(false);
              setSelectedUser(null);
              setUserSearch('');
            }}>
              Annuler
            </Button>
            <Button 
              onClick={handleCreatePrivateDiscussion}
              disabled={!selectedUser}
            >
              Créer la discussion
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialogue d'ajout de membre */}
      <Dialog open={isAddMemberDialogOpen} onOpenChange={setIsAddMemberDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Ajouter un membre</DialogTitle>
            <DialogDescription>
              Recherchez et sélectionnez un utilisateur à ajouter à cette collaboration.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="relative">
              <Input
                placeholder="Rechercher un utilisateur..."
                value={memberSearch}
                onChange={(e) => setMemberSearch(e.target.value)}
                className="w-full"
              />
              
              {/* Liste déroulante des utilisateurs */}
              {showMemberDropdown && filteredMembers.length > 0 && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-auto">
                  {filteredMembers.map((user) => (
                    <div
                      key={user.id}
                      className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                      onClick={() => handleMemberSelect(user)}
                    >
                      <div className="font-medium">{user.name}</div>
                      <div className="text-sm text-gray-500">{user.email}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            {/* Utilisateur sélectionné */}
            {selectedMember && (
              <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-medium">
                    {selectedMember.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="font-medium">{selectedMember.name}</div>
                    <div className="text-sm text-gray-500">{selectedMember.email}</div>
                  </div>
                </div>
              </div>
            )}
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setIsAddMemberDialogOpen(false);
              setSelectedMember(null);
              setMemberSearch('');
            }}>
              Annuler
            </Button>
            <Button 
              onClick={handleAddMember}
              disabled={!selectedMember}
            >
              Ajouter le membre
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialogue de création de discussion avancée */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Créer une nouvelle discussion</DialogTitle>
            <DialogDescription>
              Configurez les paramètres de votre discussion selon vos besoins.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            {/* Nom de la discussion */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Nom de la discussion *</label>
              <Input
                placeholder="Entrez le nom de la discussion..."
                value={discussionName}
                onChange={(e) => setDiscussionName(e.target.value)}
              />
            </div>
            
            {/* Description */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Description</label>
              <Textarea
                placeholder="Description de la discussion (optionnel)..."
                value={discussionDescription}
                onChange={(e) => setDiscussionDescription(e.target.value)}
                rows={3}
              />
            </div>
            
            {/* Type de discussion */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Type de discussion</label>
              <Select value={discussionType} onValueChange={(value: 'group' | 'private' | 'service') => setDiscussionType(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="group">Discussion de groupe</SelectItem>
                  <SelectItem value="private">Discussion privée</SelectItem>
                  <SelectItem value="service">Discussion de service</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            {/* Visibilité */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Visibilité</label>
              <Select value={discussionVisibility} onValueChange={(value: 'public' | 'service' | 'private') => setDiscussionVisibility(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="public">Accessible à tous</SelectItem>
                  <SelectItem value="service">Membres du service uniquement</SelectItem>
                  <SelectItem value="private">Privée (invités seulement)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            {/* Invitation d'utilisateurs (si privée) */}
            {discussionVisibility === 'private' && (
              <div className="space-y-2">
                <label className="text-sm font-medium">Inviter des utilisateurs</label>
                <div className="relative">
                  <Input
                    placeholder="Rechercher des utilisateurs à inviter..."
                    value={inviteSearch}
                    onChange={(e) => setInviteSearch(e.target.value)}
                  />
                  
                  {/* Dropdown des utilisateurs à inviter */}
                  {showInviteDropdown && filteredInviteUsers.length > 0 && (
                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-40 overflow-y-auto">
                      {filteredInviteUsers.map((user) => (
                        <div
                          key={user.id}
                          className="flex items-center gap-3 p-2 hover:bg-gray-50 cursor-pointer"
                          onClick={() => handleAddInvitedUser(user)}
                        >
                          <Avatar className="h-6 w-6">
                            <div className="w-full h-full bg-primary/10 flex items-center justify-center">
                              <UserIcon className="h-3 w-3 text-primary" />
                            </div>
                          </Avatar>
                          <div className="flex-1">
                            <p className="font-medium text-sm">{user.name}</p>
                            <p className="text-xs text-gray-500">{user.email}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                
                {/* Utilisateurs invités */}
                {invitedUsers.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-sm text-gray-600">Utilisateurs invités:</p>
                    <div className="flex flex-wrap gap-2">
                      {invitedUsers.map((user) => (
                        <div key={user.id} className="flex items-center gap-2 bg-blue-50 px-3 py-1 rounded-full">
                          <span className="text-sm">{user.name}</span>
                          <button
                            onClick={() => handleRemoveInvitedUser(user.id)}
                            className="text-blue-600 hover:text-blue-800"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setIsCreateDialogOpen(false);
              setDiscussionName('');
              setDiscussionDescription('');
              setDiscussionType('group');
              setDiscussionVisibility('public');
              setInvitedUsers([]);
              setInviteSearch('');
            }}>
              Annuler
            </Button>
            <Button 
              onClick={handleCreateAdvancedDiscussion}
              disabled={!discussionName.trim()}
            >
              Créer la discussion
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialogue de confirmation de suppression */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Supprimer la discussion</DialogTitle>
            <DialogDescription>
              Êtes-vous sûr de vouloir supprimer cette discussion ? Cette action est irréversible et supprimera tous les messages associés.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              Annuler
            </Button>
            <Button variant="destructive" onClick={handleDeleteCollaboration}>
              Supprimer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default Collaboration;
