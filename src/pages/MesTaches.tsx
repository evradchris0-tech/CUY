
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
  Search, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  FileText,
  ArrowUpRight,
  Upload,
  Download,
  Trash2,
  Paperclip 
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from '@/components/ui/pagination';
import { useToast } from '@/hooks/use-toast';
import { useDebounce } from '@/hooks/use-debounce';
import { VirtualTable, useTableColumns } from '@/components/ui/virtual-table';
import { taskService, Task as ApiTask, CreateTaskData } from '@/services/task.service';
import { userService } from '@/services/user.service';
import { serviceService, Service } from '@/services/service.service';
import webSocketService from '@/services/websocket.service';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Plus } from 'lucide-react';

interface Task {
  id: number;
  frontendId: number; // ID ordonné par le frontend (obligatoire)
  title: string;
  priority: 'high' | 'medium' | 'low';
  deadline: string;
  progress: number;
  status: 'notStarted' | 'inProgress' | 'completed';
  description?: string;
  documents?: string[];
  user_id?: number;
  created_by?: number;
  department?: string;
  assigned_to_name?: string;
  created_by_name?: string;
}

interface User {
  id: number;
  name: string;
  email?: string;
  service?: string;
  service_name?: string;
}

const priorityConfig = {
  high: { label: 'Haute', icon: <AlertCircle size={16} className="text-red-500" />, color: 'bg-red-100 text-red-700' },
  medium: { label: 'Moyenne', icon: <Clock size={16} className="text-amber-500" />, color: 'bg-amber-100 text-amber-700' },
  low: { label: 'Basse', icon: <CheckCircle2 size={16} className="text-green-500" />, color: 'bg-green-100 text-green-700' },
};

const statusConfig = {
  notStarted: { label: 'Non commencée', color: 'bg-gray-100 text-gray-700' },
  inProgress: { label: 'En cours', color: 'bg-blue-100 text-blue-700' },
  completed: { label: 'Terminée', color: 'bg-green-100 text-green-700' },
};



const MesTaches = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearchQuery = useDebounce(searchQuery, 300);
  const { createColumns } = useTableColumns<Task>();
  const [statusFilter, setStatusFilter] = useState('tous');
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isUpdateDialogOpen, setIsUpdateDialogOpen] = useState(false);
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);
  const [progressUpdate, setProgressUpdate] = useState(0);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  const [employeeSearch, setEmployeeSearch] = useState<string>('');
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [showUserDropdown, setShowUserDropdown] = useState<boolean>(false);
  const [users, setUsers] = useState<User[]>([]);
  const [isCreateTaskOpen, setIsCreateTaskOpen] = useState<boolean>(false);
  const [newTask, setNewTask] = useState<CreateTaskData>({
    title: '',
    description: '',
    status: 'notStarted',
    priority: 'medium',
    progress: 0
  });
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [showDepartmentDropdown, setShowDepartmentDropdown] = useState(false);
  const [filteredServices, setFilteredServices] = useState<Service[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<FileList | null>(null);
  const [isUploadingFile, setIsUploadingFile] = useState(false);
  const [taskAttachments, setTaskAttachments] = useState<any[]>([]);

  // Fonction pour convertir les tâches API en format composant
  const formatApiTask = (apiTask: ApiTask, index: number): Task => {
    return {
      id: apiTask.id,
      frontendId: index + 1,
      title: apiTask.title,
      priority: apiTask.priority as 'high' | 'medium' | 'low',
      deadline: apiTask.deadline ? new Date(apiTask.deadline).toLocaleDateString('fr-FR') : '',
      progress: apiTask.progress,
      status: apiTask.status,
      description: apiTask.description,
      user_id: apiTask.user_id,
      created_by: apiTask.created_by,
      department: apiTask.department,
      assigned_to_name: apiTask.assigned_to_name,
      created_by_name: apiTask.created_by_name,
      documents: apiTask.attachments?.map(att => att.file_name) || []
    };
  };

  // Charger les tâches et utilisateurs depuis l'API et initialiser WebSocket
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const [tasksData, usersData, servicesData] = await Promise.all([
          taskService.getAllTasks(),
          userService.getAllUsers(),
          serviceService.getAllServices()
        ]);
        
        const formattedTasks = tasksData.map((task, index) => formatApiTask(task, index));
        setTasks(formattedTasks);
        setUsers(usersData);
        setServices(servicesData);
      } catch (err) {
        console.error('Erreur lors du chargement des données:', err);
        setError('Une erreur est survenue lors du chargement des données.');
        toast({
          title: "Erreur",
          description: "Impossible de charger les tâches. Vérifiez votre connexion.",
          variant: "destructive"
        });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    
    // S'assurer que WebSocket est connecté
    if (!webSocketService.isSocketConnected()) {
      webSocketService.connect();
    }
    
    // Écouter les mises à jour de tâches avec gestion d'erreur
    const handleTaskUpdate = (data: any) => {
      console.log('📋 Mise à jour de tâche reçue:', data);
      try {
        // Optimiser en ne rechargeant que si nécessaire
        if (data.type === 'task-created' || data.type === 'task-updated' || data.type === 'task-deleted') {
          fetchData();
        }
      } catch (error) {
        console.error('Erreur lors du traitement de la mise à jour de tâche:', error);
      }
    };
    
    webSocketService.onTaskUpdate(handleTaskUpdate);
    
    // Nettoyage lors du démontage
    return () => {
      webSocketService.offTaskUpdate();
    };
  }, []);

  // Filter users based on search query
  useEffect(() => {
    if (employeeSearch.trim() === '') {
      setFilteredUsers([]);
      setShowUserDropdown(false);
    } else {
      const filtered = users.filter(user => 
        user.name.toLowerCase().includes(employeeSearch.toLowerCase()) ||
        user.email?.toLowerCase().includes(employeeSearch.toLowerCase())
      );
      setFilteredUsers(filtered);
      setShowUserDropdown(true);
    }
  }, [employeeSearch, users]);

  // Filter services based on department search
  useEffect(() => {
    if (selectedDepartment) {
      const filtered = services.filter(service => 
        service.nom.toLowerCase().includes(selectedDepartment.toLowerCase())
      );
      setFilteredServices(filtered);
    } else {
      setFilteredServices(services);
    }
  }, [selectedDepartment, services]);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const handleStatusFilter = (value: string) => {
    setStatusFilter(value);
  };

  const handleUpdateTask = (task: Task) => {
    // Empêcher la modification des tâches terminées
    if (task.status === 'completed') {
      toast({
        title: "Modification impossible",
        description: "Les tâches terminées ne peuvent pas être modifiées.",
        variant: "destructive"
      });
      return;
    }
    setSelectedTask(task);
    setProgressUpdate(task.progress);
    setIsUpdateDialogOpen(true);
  };

  const handleViewDetails = async (task: Task) => {
    setSelectedTask(task);
    setIsDetailsDialogOpen(true);
    // Charger les attachements de la tâche
    await loadTaskAttachments(task.id);
  };

  const handleUpdateProgress = async () => {
    if (selectedTask) {
      try {
        if (selectedTask.status === 'completed') {
          toast({
            title: "Modification impossible",
            description: "Les tâches terminées ne peuvent pas être modifiées.",
            variant: "destructive"
          });
          return;
        }

        const updateData = {
          progress: progressUpdate,
          status: progressUpdate === 100 ? 'completed' : (progressUpdate > 0 ? 'inProgress' : 'notStarted')
        };
        
        const updatedTask = await taskService.updateTask(selectedTask.id, {
          progress: updateData.progress,
          status: updateData.status as 'completed' | 'notStarted' | 'inProgress'
        });
        
        if (updatedTask) {
          const tasksData = await taskService.getAllTasks();
          const formattedTasks = tasksData.map((task, index) => formatApiTask(task, index));
          setTasks(formattedTasks);
          
          toast({
            title: "Progression mise à jour",
            description: `La progression de la tâche "${selectedTask.title}" a été mise à jour à ${progressUpdate}%.`,
          });

          setIsUpdateDialogOpen(false);
          setSelectedTask(null);
          setProgressUpdate(0);
        }
      } catch (error: any) {
        console.error('Erreur lors de la mise à jour:', error);
        toast({
          title: "Erreur",
          description: error.message || "Une erreur est survenue lors de la mise à jour de la progression.",
          variant: "destructive"
        });
      }
    }
  };

  const handleMarkAsComplete = async (taskId: number) => {
    try {
      const task = tasks.find(t => t.id === taskId);
      if (task) {
        if (task.status === 'completed') {
          toast({
            title: "Modification impossible",
            description: "Les tâches terminées ne peuvent pas être modifiées.",
            variant: "destructive"
          });
          return;
        }

        const updateData = {
          status: 'completed' as const,
          progress: 100
        };
        
        const updatedTask = await taskService.updateTask(taskId, updateData);
        
        if (updatedTask) {
          const tasksData = await taskService.getAllTasks();
          const formattedTasks = tasksData.map((task, index) => formatApiTask(task, index));
          setTasks(formattedTasks);
          
          toast({
            title: "Tâche marquée comme terminée",
            description: `La tâche ${task.frontendId} a été marquée comme terminée.`,
          });

          setIsDetailsDialogOpen(false);
        } else {
          throw new Error('Échec de la mise à jour');
        }
      }
    } catch (error) {
      console.error('Erreur lors de la mise à jour:', error);
      toast({
        title: "Erreur",
        description: "Une erreur est survenue lors de la mise à jour de la tâche.",
        variant: "destructive"
      });
    }
  };

  const handleOpenDocument = (document: string) => {
    toast({
      title: "Ouverture du document",
      description: `Le document ${document} est en cours d'ouverture.`,
    });
  };

  // Fonction pour charger les attachements d'une tâche
  const loadTaskAttachments = async (taskId: number) => {
    try {
      const attachments = await taskService.getTaskAttachments(taskId);
      setTaskAttachments(attachments);
    } catch (error) {
      console.error('Erreur lors du chargement des attachements:', error);
    }
  };

  // Fonction pour uploader un fichier
  const handleFileUpload = async (taskId: number) => {
    if (!selectedFiles || selectedFiles.length === 0) {
      toast({
        title: "Erreur",
        description: "Veuillez sélectionner un fichier à uploader.",
        variant: "destructive"
      });
      return;
    }

    setIsUploadingFile(true);
    try {
      const file = selectedFiles[0];
      await taskService.addTaskAttachment(taskId, file);
      
      toast({
        title: "Succès",
        description: "Fichier uploadé avec succès.",
      });
      
      // Recharger les attachements
      await loadTaskAttachments(taskId);
      setSelectedFiles(null);
      
      // Recharger les tâches pour mettre à jour l'affichage
      const tasksData = await taskService.getAllTasks();
      const formattedTasks = tasksData.map((task, index) => formatApiTask(task, index));
      setTasks(formattedTasks);
    } catch (error: any) {
      console.error('Erreur lors de l\'upload:', error);
      toast({
        title: "Erreur",
        description: error.message || "Erreur lors de l'upload du fichier.",
        variant: "destructive"
      });
    } finally {
      setIsUploadingFile(false);
    }
  };

  // Fonction pour télécharger un fichier
  const handleDownloadAttachment = async (attachmentId: number) => {
    try {
      await taskService.downloadTaskAttachment(attachmentId);
    } catch (error: any) {
      console.error('Erreur lors du téléchargement:', error);
      toast({
        title: "Erreur",
        description: "Erreur lors du téléchargement du fichier.",
        variant: "destructive"
      });
    }
  };

  // Fonction pour supprimer un attachement
  const handleDeleteAttachment = async (attachmentId: number) => {
    try {
      const success = await taskService.deleteTaskAttachment(attachmentId);
      if (success) {
        toast({
          title: "Succès",
          description: "Fichier supprimé avec succès.",
        });
        
        // Recharger les attachements si on est dans le modal de détails
        if (selectedTask) {
          await loadTaskAttachments(selectedTask.id);
        }
        
        // Recharger les tâches pour mettre à jour l'affichage
        const tasksData = await taskService.getAllTasks();
        const formattedTasks = tasksData.map((task, index) => formatApiTask(task, index));
        setTasks(formattedTasks);
      }
    } catch (error: any) {
      console.error('Erreur lors de la suppression:', error);
      toast({
        title: "Erreur",
        description: "Erreur lors de la suppression du fichier.",
        variant: "destructive"
      });
    }
  };

  // Handle employee selection
  const handleEmployeeSelect = (user: User) => {
    setEmployeeSearch(user.name);
    setNewTask({
      ...newTask, 
      user_id: user.id,
      department: user.service_name || ''
    });
    setShowUserDropdown(false);
  };

  const handleDepartmentSelect = (service: Service) => {
    setSelectedDepartment(service.nom);
    setNewTask({
      ...newTask,
      department: service.nom,
      service_id: service.id
    });
    setShowDepartmentDropdown(false);
  };

  // Create a new task
  const handleCreateTask = async () => {
    try {
      const createdTask = await taskService.createTask(newTask);
      if (createdTask) {
        const tasksData = await taskService.getAllTasks();
        const formattedTasks = tasksData.map((task, index) => formatApiTask(task, index));
        setTasks(formattedTasks);
        setIsCreateTaskOpen(false);
        setNewTask({
          title: '',
          description: '',
          status: 'notStarted',
          priority: 'medium',
          progress: 0
        });
        setEmployeeSearch('');
        setSelectedDepartment('');
        toast({
          title: "Tâche créée",
          description: "La nouvelle tâche a été créée avec succès.",
        });
      }
    } catch (err) {
      console.error('Error creating task:', err);
      toast({
        title: "Erreur",
        description: "Une erreur est survenue lors de la création de la tâche.",
        variant: "destructive"
      });
    }
  };

  // Filtrer les tâches
  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.id.toString().toLowerCase().includes(debouncedSearchQuery.toLowerCase()) ||
      task.title.toLowerCase().includes(debouncedSearchQuery.toLowerCase()) ||
      task.description?.toLowerCase().includes(debouncedSearchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'tous' || task.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Séparer les tâches en cours et terminées
  const filteredTachesEnCours = filteredTasks.filter(task => task.status !== 'completed');
  const filteredTachesTerminees = filteredTasks.filter(task => task.status === 'completed');

  const isTaskLate = (task: Task) => {
    if (!task.deadline) return false;
    const today = new Date();
    const deadline = new Date(task.deadline.split('/').reverse().join('-'));
    return deadline < today && task.status !== 'completed';
  };

  // Configuration des colonnes pour le VirtualTable
  const taskColumns = createColumns([
    {
      key: 'frontendId',
      header: 'ID Tâche',
      width: '100px',
      render: (task) => (
        <span className="font-medium">{task.frontendId || task.id}</span>
      )
    },
    {
      key: 'title',
      header: 'Tâche',
      render: (task) => <span>{task.title}</span>
    },
    {
      key: 'priority',
      header: 'Priorité',
      width: '120px',
      render: (task) => (
        <div className="flex items-center gap-1">
          {priorityConfig[task.priority].icon}
          <Badge 
            variant="outline" 
            className={cn(
              "font-normal", 
              priorityConfig[task.priority].color
            )}
          >
            {priorityConfig[task.priority].label}
          </Badge>
        </div>
      )
    },
    {
      key: 'department',
      header: 'Département',
      width: '120px',
      render: (task) => (
        <Badge variant="secondary" className="font-normal">
          {task.department || 'Non défini'}
        </Badge>
      )
    },
    {
      key: 'assigned_to',
      header: 'Assigné à',
      width: '120px',
      render: (task) => (
        <span className="text-sm">{task.assigned_to_name || 'Non assigné'}</span>
      )
    },
    {
      key: 'deadline',
      header: 'Échéance',
      width: '120px',
      render: (task) => (
        <span className={cn(isTaskLate(task) && "text-red-600 font-medium")}>
          {task.deadline}
          {isTaskLate(task) && <span className="ml-1">⚠️</span>}
        </span>
      )
    },
    {
      key: 'progress',
      header: 'Progression',
      width: '120px',
      render: (task) => (
        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium">{task.progress}%</span>
          <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
            <div 
              className={cn(
                "h-full rounded-full",
                task.progress < 30 ? "bg-red-500" :
                task.progress < 70 ? "bg-amber-500" : "bg-green-500"
              )}
              style={{ width: `${task.progress}%` }}
            />
          </div>
        </div>
      )
    },
    {
      key: 'status',
      header: 'Statut',
      width: '120px',
      render: (task) => (
        <Badge 
          variant="outline" 
          className={cn(
            "font-normal", 
            statusConfig[task.status].color
          )}
        >
          {statusConfig[task.status].label}
        </Badge>
      )
    },
    {
      key: 'actions',
      header: 'Actions',
      width: '160px',
      className: 'text-right',
      render: (task) => (
        <div className="text-right space-x-1">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => handleUpdateTask(task)}
            className="mr-2"
            disabled={task.status === 'completed'}
          >
            Mettre à jour
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => handleViewDetails(task)}
          >
            <FileText size={16} />
          </Button>
        </div>
      )
    }
  ]);

  // Configuration des colonnes pour les tâches terminées (sans bouton de mise à jour)
  const completedTaskColumns = createColumns([
    {
      key: 'frontendId',
      header: 'ID Tâche',
      width: '100px',
      render: (task) => (
        <span className="font-medium">{task.frontendId || task.id}</span>
      )
    },
    {
      key: 'title',
      header: 'Tâche',
      render: (task) => <span>{task.title}</span>
    },
    {
      key: 'priority',
      header: 'Priorité',
      width: '120px',
      render: (task) => (
        <div className="flex items-center gap-1">
          {priorityConfig[task.priority].icon}
          <Badge 
            variant="outline" 
            className={cn(
              "font-normal", 
              priorityConfig[task.priority].color
            )}
          >
            {priorityConfig[task.priority].label}
          </Badge>
        </div>
      )
    },
    {
      key: 'department',
      header: 'Département',
      width: '120px',
      render: (task) => (
        <Badge variant="secondary" className="font-normal">
          {task.department || 'Non défini'}
        </Badge>
      )
    },
    {
      key: 'assigned_to',
      header: 'Assigné à',
      width: '120px',
      render: (task) => (
        <span className="text-sm">{task.assigned_to_name || 'Non assigné'}</span>
      )
    },
    {
      key: 'deadline',
      header: 'Échéance',
      width: '120px',
      render: (task) => <span>{task.deadline}</span>
    },
    {
      key: 'progress',
      header: 'Progression',
      width: '120px',
      render: (task) => (
        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium">{task.progress}%</span>
          <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
            <div 
              className="h-full rounded-full bg-green-500"
              style={{ width: `${task.progress}%` }}
            />
          </div>
        </div>
      )
    },
    {
      key: 'status',
      header: 'Statut',
      width: '120px',
      render: (task) => (
        <Badge 
          variant="outline" 
          className="font-normal bg-green-100 text-green-700"
        >
          Terminée
        </Badge>
      )
    },
    {
      key: 'actions',
      header: 'Actions',
      width: '160px',
      className: 'text-right',
      render: (task) => (
        <div className="text-right">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => handleViewDetails(task)}
          >
            <FileText size={16} />
          </Button>
        </div>
      )
    }
  ]);

  return (
    <DashboardLayout title="Mes Tâches">
      <div className="space-y-8">
        {/* 2.1 En-tête de la page */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative w-full sm:w-[300px]">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <Input 
                placeholder="Rechercher une tâche..." 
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
                  <SelectItem value="notStarted">Non commencée</SelectItem>
                  <SelectItem value="inProgress">En cours</SelectItem>
                  <SelectItem value="completed">Terminée</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <Dialog open={isCreateTaskOpen} onOpenChange={setIsCreateTaskOpen}>
            <DialogTrigger asChild>
              <Button className="w-full sm:w-auto">
                <Plus className="mr-2 h-4 w-4" />
                Créer une tâche
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Nouvelle tâche</DialogTitle>
                <DialogDescription>
                  Créez une nouvelle tâche et assignez-la à un employé.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="title">Titre de la tâche</Label>
                  <Input 
                    id="title" 
                    placeholder="Titre de la tâche" 
                    value={newTask.title}
                    onChange={(e) => setNewTask({...newTask, title: e.target.value})}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea 
                    id="description" 
                    placeholder="Description détaillée de la tâche..." 
                    value={newTask.description || ''}
                    onChange={(e) => setNewTask({...newTask, description: e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2 relative">
                    <Label htmlFor="assigned-to">Assignée à</Label>
                    <div className="relative">
                      <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="assigned-to"
                        placeholder="Rechercher un employé par nom ou email..."
                        className="pl-8"
                        value={employeeSearch}
                        onChange={(e) => setEmployeeSearch(e.target.value)}
                        onFocus={() => employeeSearch && setShowUserDropdown(true)}
                      />
                      {showUserDropdown && filteredUsers.length > 0 && (
                        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-auto">
                          {filteredUsers.map(user => (
                            <div
                              key={user.id}
                              className="px-3 py-2 hover:bg-gray-100 cursor-pointer border-b border-gray-100 last:border-b-0"
                              onClick={() => handleEmployeeSelect(user)}
                            >
                              <div className="font-medium">{user.name}</div>
                              <div className="text-sm text-gray-500">{user.email}</div>
                              <div className="text-xs text-blue-600">{user.service_name || 'Aucun département'}</div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="grid gap-2 relative">
                    <Label htmlFor="department">Département</Label>
                    <div className="relative">
                      <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="department"
                        placeholder="Rechercher un département..."
                        className="pl-8"
                        value={selectedDepartment}
                        onChange={(e) => {
                          setSelectedDepartment(e.target.value);
                          setShowDepartmentDropdown(true);
                        }}
                        onFocus={() => setShowDepartmentDropdown(true)}
                      />
                      {showDepartmentDropdown && filteredServices.length > 0 && (
                        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-auto">
                          {filteredServices.map(service => (
                            <div
                              key={service.id}
                              className="px-3 py-2 hover:bg-gray-100 cursor-pointer border-b border-gray-100 last:border-b-0"
                              onClick={() => handleDepartmentSelect(service)}
                            >
                              <div className="font-medium">{service.nom}</div>
                              <div className="text-xs text-gray-500">{service.sous_direction_name}</div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="priority">Priorité</Label>
                    <Select
                      value={newTask.priority || 'medium'}
                      onValueChange={(value) => setNewTask({...newTask, priority: value as 'low' | 'medium' | 'high'})}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Basse</SelectItem>
                        <SelectItem value="medium">Moyenne</SelectItem>
                        <SelectItem value="high">Élevée</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="due-date">Date limite</Label>
                    <Input 
                      id="due-date" 
                      type="date" 
                      value={newTask.deadline || ''}
                      onChange={(e) => setNewTask({...newTask, deadline: e.target.value})}
                    />
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="attachments">Pièces jointes</Label>
                  <Input id="attachments" type="file" multiple className="cursor-pointer" />
                  <p className="text-xs text-muted-foreground">Vous pouvez ajouter plusieurs fichiers (max 5MB par fichier)</p>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsCreateTaskOpen(false)}>Annuler</Button>
                <Button type="button" onClick={handleCreateTask}>Créer la tâche</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* État de chargement */}
        {loading && (
          <div className="flex justify-center items-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-2">Chargement des tâches...</span>
          </div>
        )}
        
        {/* État d'erreur */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-600">{error}</p>
          </div>
        )}
        
        {/* Contenu principal */}
        {!loading && !error && (
          <>
            {/* 2.2 Liste des tâches en cours */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-medium">Tâches en cours ({filteredTachesEnCours.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <VirtualTable
                  data={filteredTachesEnCours}
                  columns={taskColumns}
                  height={400}
                  rowHeight={70}
                  emptyMessage={debouncedSearchQuery ? 
                    `Aucune tâche en cours trouvée pour "${debouncedSearchQuery}".` : 
                    "Aucune tâche en cours correspondant aux critères."
                  }
                  className="w-full"
                />
              </CardContent>
        </Card>

            {/* 2.3 Section "Tâches terminées" */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-medium">Tâches terminées ({filteredTachesTerminees.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <VirtualTable
                  data={filteredTachesTerminees}
                  columns={completedTaskColumns}
                  height={300}
                  rowHeight={70}
                  emptyMessage={debouncedSearchQuery ? 
                    `Aucune tâche terminée trouvée pour "${debouncedSearchQuery}".` : 
                    "Aucune tâche terminée correspondant aux critères."
                  }
                  className="w-full"
                />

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
                    <PaginationNext href="#" />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>

      {/* Modal de mise à jour du statut */}
      <Dialog open={isUpdateDialogOpen} onOpenChange={setIsUpdateDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Mettre à jour la tâche {selectedTask?.id}</DialogTitle>
            <DialogDescription>
              {selectedTask?.title}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <p className="text-sm font-medium mb-2">Progression actuelle: {progressUpdate}%</p>
              <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden mb-4">
                <div 
                  className={cn(
                    "h-full rounded-full",
                    progressUpdate < 30 ? "bg-red-500" :
                    progressUpdate < 70 ? "bg-amber-500" : "bg-green-500"
                  )}
                  style={{ width: `${progressUpdate}%` }}
                />
              </div>
              <Input
                type="range"
                min="0"
                max="100"
                value={progressUpdate}
                onChange={(e) => setProgressUpdate(parseInt(e.target.value))}
                className="w-full"
              />
            </div>
            <div>
              <p className="text-sm font-medium mb-2">Statut</p>
              <Select defaultValue={selectedTask?.status}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner le statut" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="notStarted">Non commencée</SelectItem>
                  <SelectItem value="inProgress">En cours</SelectItem>
                  <SelectItem value="completed">Terminée</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsUpdateDialogOpen(false)}>
              Annuler
            </Button>
            <Button onClick={handleUpdateProgress}>
              Enregistrer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal de détails */}
      <Dialog open={isDetailsDialogOpen} onOpenChange={setIsDetailsDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Détails de la tâche {selectedTask?.id}</DialogTitle>
            <DialogDescription>
              {selectedTask?.title}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium mb-1">Priorité</p>
                {selectedTask && (
                  <div className="flex items-center gap-1">
                    {priorityConfig[selectedTask.priority].icon}
                    <Badge 
                      variant="outline" 
                      className={cn(
                        "font-normal", 
                        priorityConfig[selectedTask.priority].color
                      )}
                    >
                      {priorityConfig[selectedTask.priority].label}
                    </Badge>
                  </div>
                )}
              </div>
              <div>
                <p className="text-sm font-medium mb-1">Échéance</p>
                <p className="text-sm text-muted-foreground">{selectedTask?.deadline}</p>
              </div>
            </div>
            <div>
              <p className="text-sm font-medium mb-1">Statut</p>
              {selectedTask && (
                <Badge 
                  variant="outline" 
                  className={cn(
                    "font-normal", 
                    statusConfig[selectedTask.status].color
                  )}
                >
                  {statusConfig[selectedTask.status].label}
                </Badge>
              )}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium mb-1">Département</p>
                <Badge variant="secondary" className="font-normal">
                  {selectedTask?.department || 'Non défini'}
                </Badge>
              </div>
              <div>
                <p className="text-sm font-medium mb-1">Assigné à</p>
                <p className="text-sm text-muted-foreground">{selectedTask?.assigned_to_name || 'Non assigné'}</p>
              </div>
            </div>
            <div>
              <p className="text-sm font-medium mb-1">Créé par</p>
              <p className="text-sm text-muted-foreground">{selectedTask?.created_by_name || 'Inconnu'}</p>
            </div>
            <div>
              <p className="text-sm font-medium mb-1">Description</p>
              <p className="text-sm text-muted-foreground">{selectedTask?.description}</p>
            </div>
            <div>
              <p className="text-sm font-medium mb-2">Documents associés</p>
              
              {/* Section d'upload de fichier */}
              <div className="mb-4 p-3 border border-dashed border-gray-300 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Input
                    type="file"
                    onChange={(e) => setSelectedFiles(e.target.files)}
                    className="flex-1"
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.jpg,.jpeg,.png,.gif"
                  />
                  <Button 
                    onClick={() => selectedTask && handleFileUpload(selectedTask.id)}
                    disabled={isUploadingFile || !selectedFiles}
                    size="sm"
                  >
                    {isUploadingFile ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    ) : (
                      <Upload size={16} />
                    )}
                  </Button>
                </div>
                <p className="text-xs text-gray-500">Formats acceptés: PDF, Word, Excel, PowerPoint, images, texte (max 10MB)</p>
              </div>

              {/* Liste des attachements */}
              {taskAttachments && taskAttachments.length > 0 ? (
                <ul className="space-y-2">
                  {taskAttachments.map((attachment) => (
                    <li key={attachment.id} className="flex items-center justify-between p-2 border rounded-lg">
                      <div className="flex items-center gap-2">
                        <Paperclip size={14} className="text-gray-500" />
                        <span className="text-sm">{attachment.file_name}</span>
                        <span className="text-xs text-gray-500">({Math.round(attachment.file_size / 1024)} KB)</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => handleDownloadAttachment(attachment.id)}
                          className="h-8 w-8 p-0"
                        >
                          <Download size={14} />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => handleDeleteAttachment(attachment.id)}
                          className="h-8 w-8 p-0 text-red-600 hover:text-red-800"
                        >
                          <Trash2 size={14} />
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">Aucun document associé</p>
              )}
            </div>
          </div>
          <DialogFooter className="sm:justify-start">
            {selectedTask?.status !== 'completed' && (
              <Button 
                variant="outline" 
                onClick={() => selectedTask && handleMarkAsComplete(selectedTask.id)}
                className="mr-2"
              >
                <CheckCircle2 size={16} className="mr-2" />
                Marquer comme terminée
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default MesTaches;
