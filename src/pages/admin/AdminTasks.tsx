
import React, { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card } from '@/components/ui/card';
import { 
  Search, 
  Plus, 
  Filter, 
  Edit, 
  Trash2, 
  CheckCircle,
  AlertCircle,
  Clock,
  Calendar,
  Loader2,
  Upload,
  Download,
  Paperclip,
  FileText
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { UserCircle } from "lucide-react";
import { taskService, Task as ApiTask, CreateTaskData, UpdateTaskData } from '@/services/task.service';
import { userService, User } from '@/services/user.service';
import { serviceService, Service } from '@/services/service.service';
import webSocketService from '@/services/websocket.service';
import { useToast } from '@/hooks/use-toast';
import { useDebounce } from '@/hooks/use-debounce';

// Task Type for component use
interface Task {
  id: number;
  frontendId: number;
  title: string;
  description: string;
  assignedTo: string;
  assignedToAvatar?: string;
  status: 'todo' | 'in-progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
  dueDate: string | null;
  createdAt: string;
  department: string;
  comments?: Comment[];
  attachments?: Attachment[];
  user_id?: number;
}

interface Comment {
  id: string;
  author: string;
  authorAvatar?: string;
  text: string;
  timestamp: string;
}

interface Attachment {
  id: number;
  name: string;
  type: string;
  size: string;
  uploadedBy: string;
  uploadedAt: string;
}

// AdminTasks Component
const AdminTasks = () => {
  const { toast } = useToast();
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const debouncedSearchQuery = useDebounce(searchQuery, 300);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isTaskDetailOpen, setIsTaskDetailOpen] = useState<boolean>(false);
  const [isCreateTaskOpen, setIsCreateTaskOpen] = useState<boolean>(false);
  
  // State for API data
  const [tasks, setTasks] = useState<Task[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [newTask, setNewTask] = useState<CreateTaskData>({
    title: '',
    description: '',
    status: 'notStarted',
    priority: 'medium',
    progress: 0
  });
  const [employeeSearch, setEmployeeSearch] = useState<string>('');
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [showUserDropdown, setShowUserDropdown] = useState<boolean>(false);
  const [selectedDepartment, setSelectedDepartment] = useState<string>('');
  const [showDepartmentDropdown, setShowDepartmentDropdown] = useState<boolean>(false);
  const [filteredServices, setFilteredServices] = useState<Service[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<FileList | null>(null);
  const [isUploadingFile, setIsUploadingFile] = useState(false);
  const [taskAttachments, setTaskAttachments] = useState<any[]>([]);

  // Fetch tasks and users on component mount and initialize WebSocket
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
        
        // Convert API tasks to component format
        const formattedTasks = tasksData.map(formatApiTask);
        
        setTasks(formattedTasks);
        setUsers(usersData);
        setServices(servicesData);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError('Une erreur est survenue lors du chargement des données. Veuillez réessayer.');
        setLoading(false);
      }
    };

    fetchData();
    
    // Écouter les mises à jour de tâches
    webSocketService.onTaskUpdate(() => {
      fetchData();
    });
    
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
    if (selectedDepartment.trim() === '') {
      setFilteredServices(services); // Show all services when no search text
    } else {
      const filtered = services.filter(service => 
        service.nom.toLowerCase().includes(selectedDepartment.toLowerCase())
      );
      setFilteredServices(filtered);
    }
  }, [selectedDepartment, services]);

  // Helper function to format API task to component task
  const formatApiTask = (apiTask: ApiTask, index: number): Task => {
    return {
      id: apiTask.id,
      frontendId: index + 1,
      title: apiTask.title,
      description: apiTask.description || '',
      assignedTo: apiTask.assigned_to_name || 'Non assigné',
      assignedToAvatar: apiTask.assigned_to_avatar,
      // Convert API status to component status
      status: apiTask.status === 'notStarted' ? 'todo' : 
              apiTask.status === 'inProgress' ? 'in-progress' : 'completed',
      priority: apiTask.priority || 'medium',
      dueDate: apiTask.deadline || null,
      createdAt: apiTask.created_at,
      department: apiTask.department || 'Non défini',
      user_id: apiTask.user_id,
      attachments: apiTask.attachments ? apiTask.attachments.map(att => ({
        id: att.id,
        name: att.file_name,
        type: att.file_type,
        size: formatFileSize(att.file_size),
        uploadedBy: att.uploaded_by_name || 'Utilisateur',
        uploadedAt: att.uploaded_at
      })) : []
    };
  };

  // Helper function to format file size
  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  // Load task attachments
  const loadTaskAttachments = async (taskId: number) => {
    try {
      const attachments = await taskService.getTaskAttachments(taskId);
      setTaskAttachments(attachments);
    } catch (error) {
      console.error('Erreur lors du chargement des pièces jointes:', error);
      toast({
        title: "Erreur",
        description: "Impossible de charger les pièces jointes",
        variant: "destructive"
      });
    }
  };

  // Handle file upload
  const handleFileUpload = async (taskId: number) => {
    if (!selectedFiles || selectedFiles.length === 0) {
      toast({
        title: "Erreur",
        description: "Veuillez sélectionner un fichier",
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
        description: "Fichier uploadé avec succès"
      });
      
      // Reset file input
      setSelectedFiles(null);
      const fileInput = document.getElementById('file-upload-admin') as HTMLInputElement;
      if (fileInput) fileInput.value = '';
      
      // Reload attachments and tasks
      await loadTaskAttachments(taskId);
      const tasksData = await taskService.getAllTasks();
      const formattedTasks = tasksData.map((task, index) => formatApiTask(task, index));
      setTasks(formattedTasks);
    } catch (error) {
      console.error('Erreur lors de l\'upload:', error);
      toast({
        title: "Erreur",
        description: "Erreur lors de l'upload du fichier",
        variant: "destructive"
      });
    } finally {
      setIsUploadingFile(false);
    }
  };

  // Handle download attachment
  const handleDownloadAttachment = async (attachmentId: number) => {
    try {
      await taskService.downloadTaskAttachment(attachmentId);
    } catch (error) {
      console.error('Erreur lors du téléchargement:', error);
      toast({
        title: "Erreur",
        description: "Erreur lors du téléchargement du fichier",
        variant: "destructive"
      });
    }
  };

  // Handle delete attachment
  const handleDeleteAttachment = async (attachmentId: number, taskId: number) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cette pièce jointe ?')) {
      return;
    }

    try {
      await taskService.deleteTaskAttachment(attachmentId);
      
      toast({
        title: "Succès",
        description: "Pièce jointe supprimée avec succès"
      });
      
      // Reload attachments and tasks
      await loadTaskAttachments(taskId);
      const tasksData = await taskService.getAllTasks();
      const formattedTasks = tasksData.map((task, index) => formatApiTask(task, index));
      setTasks(formattedTasks);
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
      toast({
        title: "Erreur",
        description: "Erreur lors de la suppression de la pièce jointe",
        variant: "destructive"
      });
    }
  };

  // Handle employee selection
  const handleEmployeeSelect = (user: User) => {
    setEmployeeSearch(user.name);
    
    // Construire l'information complète du département
    let departmentInfo = '';
    if (user.direction_name) {
      departmentInfo = user.direction_name;
      if (user.sous_direction_name) {
        departmentInfo += ` - ${user.sous_direction_name}`;
      }
      if (user.service_name) {
        departmentInfo += ` - ${user.service_name}`;
      }
    } else if (user.service_name) {
      departmentInfo = user.service_name;
    }
    
    setSelectedDepartment(departmentInfo); // Update department field visually
    setNewTask({
      ...newTask, 
      user_id: user.id,
      department: departmentInfo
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

  const handleCreateTask = async () => {
    try {
      const createdTask = await taskService.createTask(newTask);
      if (createdTask) {
        setTasks([...tasks, formatApiTask(createdTask, tasks.length)]);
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
      }
    } catch (err) {
      console.error('Error creating task:', err);
      setError('Une erreur est survenue lors de la création de la tâche.');
    }
  };

  // Delete a task
  const handleDeleteTask = async (taskId: number, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent opening task details
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette tâche ?')) {
      try {
        const success = await taskService.deleteTask(taskId);
        if (success) {
          setTasks(tasks.filter(task => task.id !== taskId));
        }
      } catch (err) {
        console.error('Error deleting task:', err);
        setError('Une erreur est survenue lors de la suppression de la tâche.');
      }
    }
  };

  // Update task status
  const handleUpdateTaskStatus = async (taskId: number, newStatus: 'notStarted' | 'inProgress' | 'completed', e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent opening task details
    try {
      const taskToUpdate = tasks.find(task => task.id === taskId);
      if (!taskToUpdate) return;

      if (taskToUpdate.status === 'completed') {
        setError('Les tâches terminées ne peuvent pas être modifiées.');
        return;
      }

      const updateData: UpdateTaskData = {
        status: newStatus
      };

      const updatedTask = await taskService.updateTask(taskId, updateData);
      if (updatedTask) {
        const tasksData = await taskService.getAllTasks();
        const formattedTasks = tasksData.map((task, index) => formatApiTask(task, index));
        setTasks(formattedTasks);
      }
    } catch (err) {
      console.error('Error updating task status:', err);
      setError('Une erreur est survenue lors de la mise à jour du statut de la tâche.');
    }
  };
  
  // Filter tasks based on the current filters
  const filteredTasks = tasks.filter(task => {
    // Filter by status
    if (statusFilter !== 'all' && task.status !== statusFilter) {
      return false;
    }
    
    // Filter by priority
    if (priorityFilter !== 'all' && task.priority !== priorityFilter) {
      return false;
    }
    
    // Filter by search query (title, assignedTo, department)
    if (debouncedSearchQuery && !task.title.toLowerCase().includes(debouncedSearchQuery.toLowerCase()) &&
        !task.assignedTo.toLowerCase().includes(debouncedSearchQuery.toLowerCase()) &&
        !task.department.toLowerCase().includes(debouncedSearchQuery.toLowerCase())) {
      return false;
    }
    
    return true;
  });

  // Status badge renderer
  const renderStatusBadge = (status: string) => {
    switch (status) {
      case 'todo':
        return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">À faire</Badge>;
      case 'in-progress':
        return <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">En cours</Badge>;
      case 'completed':
        return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Terminée</Badge>;
      default:
        return null;
    }
  };

  // Priority badge renderer
  const renderPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'low':
        return <Badge variant="outline" className="bg-slate-50 text-slate-700 border-slate-200">Basse</Badge>;
      case 'medium':
        return <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">Moyenne</Badge>;
      case 'high':
        return <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">Élevée</Badge>;
      default:
        return null;
    }
  };
  
  // Show task details
  const handleTaskClick = async (task: Task) => {
    setSelectedTask(task);
    setIsTaskDetailOpen(true);
    await loadTaskAttachments(task.id);
  };
  
  return (
    <AdminLayout title="Gestion des Tâches">
      <div className="space-y-6">
        {/* Header with search and filters */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <div className="relative w-full sm:w-96">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Rechercher une tâche, un employé..."
                className="pl-8 w-full"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Button variant="outline" size="icon">
              <Filter className="h-4 w-4" />
            </Button>
          </div>
          <Dialog open={isCreateTaskOpen} onOpenChange={setIsCreateTaskOpen}>
            <DialogTrigger asChild>
              <Button className="ml-auto">
                <Plus className="mr-2 h-4 w-4" />
                Créer une Tâche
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
                        onFocus={() => {
                          setShowDepartmentDropdown(true);
                          if (selectedDepartment.trim() === '') {
                            setFilteredServices(services);
                          }
                        }}
                        onBlur={() => {
                          // Delay hiding to allow click on dropdown items
                          setTimeout(() => setShowDepartmentDropdown(false), 200);
                        }}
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
        
        {/* Status and Priority Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="w-full sm:w-64">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Statut de la tâche" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les statuts</SelectItem>
                <SelectItem value="todo">À faire</SelectItem>
                <SelectItem value="in-progress">En cours</SelectItem>
                <SelectItem value="completed">Terminée</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="w-full sm:w-64">
            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Priorité" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes les priorités</SelectItem>
                <SelectItem value="low">Priorité basse</SelectItem>
                <SelectItem value="medium">Priorité moyenne</SelectItem>
                <SelectItem value="high">Priorité élevée</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        
        {/* Tasks Table */}
        <Card>
          {loading ? (
            <div className="flex justify-center items-center p-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <span className="ml-2">Chargement des tâches...</span>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center p-8 text-center">
              <AlertCircle className="h-8 w-8 text-red-500 mb-2" />
              <p className="text-red-500 mb-4">{error}</p>
              <Button onClick={() => window.location.reload()}>Réessayer</Button>
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-8 text-center">
              <p className="text-muted-foreground mb-4">Aucune tâche ne correspond à vos critères de recherche.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[300px]">Titre de la tâche</TableHead>
                  <TableHead>Assignée à</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Priorité</TableHead>
                  <TableHead>Date limite</TableHead>
                  <TableHead>Département</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTasks.map((task) => (
                  <TableRow 
                    key={task.id} 
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleTaskClick(task)}
                  >
                    <TableCell className="font-medium">{task.title}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Avatar className="h-8 w-8">
                          <UserCircle className="h-8 w-8 text-gray-400" />
                        </Avatar>
                        {task.assignedTo}
                      </div>
                    </TableCell>
                    <TableCell>{renderStatusBadge(task.status)}</TableCell>
                    <TableCell>{renderPriorityBadge(task.priority)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        {task.dueDate ? new Date(task.dueDate).toLocaleDateString('fr-FR') : 'Non définie'}
                      </div>
                    </TableCell>
                    <TableCell>{task.department}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                        <Button variant="ghost" size="icon" title="Modifier">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          title="Supprimer"
                          onClick={(e) => handleDeleteTask(task.id, e)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          title="Marquer comme terminée"
                          className={task.status === 'completed' ? 'text-green-500' : ''}
                          onClick={(e) => handleUpdateTaskStatus(
                            task.id, 
                            task.status === 'completed' ? 'notStarted' : 'completed', 
                            e
                          )}
                        >
                          <CheckCircle className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </Card>
        
        {/* Task Detail Dialog */}
        <Dialog open={isTaskDetailOpen} onOpenChange={setIsTaskDetailOpen}>
          <DialogContent className="sm:max-w-[800px] max-h-[80vh] overflow-y-auto">
            {selectedTask && (
              <>
                <DialogHeader>
                  <DialogTitle className="text-xl flex items-center gap-2">
                    {selectedTask.title}
                    {renderPriorityBadge(selectedTask.priority)}
                  </DialogTitle>
                  <DialogDescription>
                    <div className="flex items-center gap-3 mt-2">
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span>Créée le {new Date(selectedTask.createdAt).toLocaleDateString('fr-FR')}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span>Échéance: {new Date(selectedTask.dueDate).toLocaleDateString('fr-FR')}</span>
                      </div>
                    </div>
                  </DialogDescription>
                </DialogHeader>
                
                <div className="grid md:grid-cols-3 gap-6 py-4">
                  {/* Left column */}
                  <div className="md:col-span-2 space-y-6">
                    <div>
                      <h3 className="text-lg font-medium mb-2">Description</h3>
                      <p className="text-muted-foreground">{selectedTask.description}</p>
                    </div>
                    
                    <div>
                      <h3 className="text-lg font-medium mb-2">Commentaires</h3>
                      {selectedTask.comments && selectedTask.comments.length > 0 ? (
                        <div className="space-y-3">
                          {selectedTask.comments.map(comment => (
                            <div key={comment.id} className="bg-muted rounded-md p-3">
                              <div className="flex items-center gap-2 mb-1">
                                <Avatar className="h-8 w-8">
                                  <UserCircle className="h-8 w-8 text-gray-400" />
                                </Avatar>
                                <div>
                                  <p className="font-medium">{comment.author}</p>
                                  <p className="text-xs text-muted-foreground">{comment.timestamp}</p>
                                </div>
                              </div>
                              <p>{comment.text}</p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-muted-foreground">Aucun commentaire pour le moment.</p>
                      )}
                      
                      <div className="mt-4">
                        <Textarea placeholder="Ajouter un commentaire..." className="min-h-[100px]" />
                        <Button className="mt-2">Publier</Button>
                      </div>
                    </div>
                  </div>
                  
                  {/* Right column */}
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-sm font-medium mb-2">Statut</h3>
                      <Select defaultValue={selectedTask.status}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="todo">À faire</SelectItem>
                          <SelectItem value="in-progress">En cours</SelectItem>
                          <SelectItem value="completed">Terminée</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <h3 className="text-sm font-medium mb-2">Assignée à</h3>
                      <div className="flex items-center gap-2 p-2 border rounded-md">
                        <Avatar className="h-8 w-8">
                          <UserCircle className="h-8 w-8 text-gray-400" />
                        </Avatar>
                        <span>{selectedTask.assignedTo}</span>
                      </div>
                    </div>
                    
                    <div>
                      <h3 className="text-sm font-medium mb-2">Département</h3>
                      <div className="p-2 border rounded-md">
                        {selectedTask.department}
                      </div>
                    </div>
                    
                    <div>
                      <h3 className="text-sm font-medium mb-2">Pièces jointes</h3>
                      
                      {/* File Upload Section */}
                      <div className="space-y-2 mb-4">
                        <div className="flex items-center gap-2">
                          <input
                            id="file-upload-admin"
                            type="file"
                            className="hidden"
                            onChange={(e) => setSelectedFiles(e.target.files)}
                            accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.jpg,.jpeg,.png,.gif"
                          />
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => document.getElementById('file-upload-admin')?.click()}
                            className="flex-1"
                          >
                            <Paperclip className="mr-2 h-4 w-4" />
                            Choisir un fichier
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => selectedTask && handleFileUpload(selectedTask.id)}
                            disabled={!selectedFiles || isUploadingFile}
                          >
                            {isUploadingFile ? (
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            ) : (
                              <Upload className="mr-2 h-4 w-4" />
                            )}
                            {isUploadingFile ? 'Upload...' : 'Upload'}
                          </Button>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Formats acceptés: PDF, DOC, XLS, PPT, TXT, Images (max 10MB)
                        </p>
                      </div>

                      {/* Attachments List */}
                      {taskAttachments && taskAttachments.length > 0 ? (
                        <div className="space-y-2">
                          {taskAttachments.map(attachment => (
                            <div key={attachment.id} className="flex items-center gap-2 p-2 border rounded-md">
                              <FileText className="h-4 w-4 text-blue-500" />
                              <div className="flex-1 min-w-0">
                                <p className="truncate text-sm font-medium">{attachment.file_name}</p>
                                <p className="text-xs text-muted-foreground">
                                  {formatFileSize(attachment.file_size)} • Uploadé le {new Date(attachment.uploaded_at).toLocaleDateString('fr-FR')}
                                </p>
                              </div>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleDownloadAttachment(attachment.id)}
                                title="Télécharger"
                              >
                                <Download className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => selectedTask && handleDeleteAttachment(attachment.id, selectedTask.id)}
                                title="Supprimer"
                                className="text-red-500 hover:text-red-700"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-muted-foreground text-sm">Aucune pièce jointe.</p>
                      )}
                    </div>
                  </div>
                </div>
                
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsTaskDetailOpen(false)}>Fermer</Button>
                  <Button>Sauvegarder les modifications</Button>
                </DialogFooter>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
};

export default AdminTasks;
