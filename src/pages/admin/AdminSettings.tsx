
import React, { useState } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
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
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { 
  Search, 
  Plus, 
  Edit, 
  Trash2, 
  Save, 
  AlertTriangle, 
  Shield, 
  Bell, 
  Mail, 
  Phone, 
  RefreshCw, 
  Lock, 
  Eye, 
  EyeOff, 
  User,
  UserPlus,
  Users,
  Settings,
  Database
} from 'lucide-react';

// Types for the settings data
interface Role {
  id: string;
  name: string;
  description: string;
  permissions: Permission[];
  userCount: number;
}

interface Permission {
  id: string;
  name: string;
  description: string;
  module: 'tasks' | 'requests' | 'users' | 'collaboration' | 'settings';
  enabled: boolean;
}

interface NotificationType {
  id: string;
  name: string;
  description: string;
  emailEnabled: boolean;
  pushEnabled: boolean;
  smsEnabled: boolean;
}

interface SecurityLog {
  id: string;
  user: string;
  action: string;
  ip: string;
  timestamp: string;
  status: 'success' | 'warning' | 'error';
}

// Sample data
const roles: Role[] = [
  {
    id: 'role-001',
    name: 'Administrateur',
    description: 'Accès complet à toutes les fonctionnalités du système',
    permissions: [],
    userCount: 3
  },
  {
    id: 'role-002',
    name: 'Manager',
    description: 'Gestion des tâches et des équipes, validation des demandes',
    permissions: [],
    userCount: 8
  },
  {
    id: 'role-003',
    name: 'Employé standard',
    description: 'Accès limité aux tâches assignées et à la collaboration',
    permissions: [],
    userCount: 24
  },
  {
    id: 'role-004',
    name: 'Consultation',
    description: 'Consultation uniquement, pas de modifications',
    permissions: [],
    userCount: 5
  }
];

const permissions: Permission[] = [
  {
    id: 'perm-001',
    name: 'Créer des tâches',
    description: 'Autorisation de créer de nouvelles tâches',
    module: 'tasks',
    enabled: true
  },
  {
    id: 'perm-002',
    name: 'Assigner des tâches',
    description: 'Autorisation d\'assigner des tâches aux utilisateurs',
    module: 'tasks',
    enabled: true
  },
  {
    id: 'perm-003',
    name: 'Approuver des demandes',
    description: 'Autorisation d\'approuver les demandes soumises',
    module: 'requests',
    enabled: true
  },
  {
    id: 'perm-004',
    name: 'Gérer les utilisateurs',
    description: 'Autorisation de créer, modifier et supprimer des utilisateurs',
    module: 'users',
    enabled: true
  },
  {
    id: 'perm-005',
    name: 'Créer des groupes',
    description: 'Autorisation de créer des groupes de collaboration',
    module: 'collaboration',
    enabled: true
  },
  {
    id: 'perm-006',
    name: 'Modifier les paramètres',
    description: 'Autorisation de modifier les paramètres du système',
    module: 'settings',
    enabled: true
  }
];

const notificationTypes: NotificationType[] = [
  {
    id: 'notif-001',
    name: 'Nouvelle tâche assignée',
    description: 'Notification lorsqu\'une nouvelle tâche est assignée à un utilisateur',
    emailEnabled: true,
    pushEnabled: true,
    smsEnabled: false
  },
  {
    id: 'notif-002',
    name: 'Tâche modifiée',
    description: 'Notification lorsqu\'une tâche assignée est modifiée',
    emailEnabled: true,
    pushEnabled: true,
    smsEnabled: false
  },
  {
    id: 'notif-003',
    name: 'Demande approuvée/rejetée',
    description: 'Notification lorsqu\'une demande est approuvée ou rejetée',
    emailEnabled: true,
    pushEnabled: true,
    smsEnabled: true
  },
  {
    id: 'notif-004',
    name: 'Nouveau message',
    description: 'Notification lors de la réception d\'un nouveau message',
    emailEnabled: false,
    pushEnabled: true,
    smsEnabled: false
  },
  {
    id: 'notif-005',
    name: 'Fichier partagé',
    description: 'Notification lorsqu\'un fichier est partagé',
    emailEnabled: true,
    pushEnabled: true,
    smsEnabled: false
  }
];

const securityLogs: SecurityLog[] = [
  {
    id: 'log-001',
    user: 'admin@cuy.com',
    action: 'Connexion réussie',
    ip: '192.168.1.100',
    timestamp: '2023-05-01 08:25:42',
    status: 'success'
  },
  {
    id: 'log-002',
    user: 'marie.kouam@cuy.com',
    action: 'Tentative de connexion échouée',
    ip: '192.168.1.105',
    timestamp: '2023-05-01 09:15:18',
    status: 'error'
  },
  {
    id: 'log-003',
    user: 'thomas.mbola@cuy.com',
    action: 'Modification de rôle utilisateur',
    ip: '192.168.1.110',
    timestamp: '2023-05-01 10:30:05',
    status: 'warning'
  },
  {
    id: 'log-004',
    user: 'paul.biya@cuy.com',
    action: 'Connexion réussie',
    ip: '192.168.1.115',
    timestamp: '2023-05-01 11:05:23',
    status: 'success'
  },
  {
    id: 'log-005',
    user: 'admin@cuy.com',
    action: 'Modification des paramètres système',
    ip: '192.168.1.100',
    timestamp: '2023-05-01 13:45:12',
    status: 'warning'
  }
];

// The main component
const AdminSettings = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [editingRoleId, setEditingRoleId] = useState<string | null>(null);
  const [showBackupConfirm, setShowBackupConfirm] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  // Status badge for security logs
  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'success':
        return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Succès</Badge>;
      case 'warning':
        return <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">Attention</Badge>;
      case 'error':
        return <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">Erreur</Badge>;
      default:
        return null;
    }
  };

  return (
    <AdminLayout title="Paramètres">
      <div className="space-y-6">
        {/* Page header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <h1 className="text-2xl font-bold">Paramètres et Configuration</h1>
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
        </div>

        {/* Settings tabs */}
        <Tabs defaultValue="roles">
          <TabsList className="mb-6">
            <TabsTrigger value="roles">
              <Users className="mr-2 h-4 w-4" />
              Rôles et Permissions
            </TabsTrigger>
            <TabsTrigger value="customization">
              <Settings className="mr-2 h-4 w-4" />
              Personnalisation
            </TabsTrigger>
            <TabsTrigger value="security">
              <Shield className="mr-2 h-4 w-4" />
              Sécurité et Accès
            </TabsTrigger>
          </TabsList>

          {/* Roles and Permissions Tab */}
          <TabsContent value="roles" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">Rôles disponibles</h2>
              <Dialog>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Ajouter un rôle
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[550px]">
                  <DialogHeader>
                    <DialogTitle>Ajouter un nouveau rôle</DialogTitle>
                    <DialogDescription>
                      Créez un nouveau rôle et configurez ses permissions.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                      <Label htmlFor="role-name">Nom du rôle</Label>
                      <Input id="role-name" placeholder="ex: Gestionnaire Urbanisme" />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="role-description">Description</Label>
                      <Textarea id="role-description" placeholder="Description des responsabilités et accès..." />
                    </div>
                    <div>
                      <h4 className="font-medium mb-2">Permissions</h4>
                      <div className="space-y-2 max-h-[200px] overflow-y-auto p-2">
                        {permissions.map(permission => (
                          <div key={permission.id} className="flex items-center justify-between border p-2 rounded-md">
                            <div>
                              <p className="font-medium">{permission.name}</p>
                              <p className="text-sm text-muted-foreground">{permission.description}</p>
                            </div>
                            <Switch defaultChecked={permission.enabled} />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline">Annuler</Button>
                    <Button>Créer le rôle</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            {/* Roles table */}
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nom du rôle</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Utilisateurs</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {roles.map((role) => (
                      <TableRow key={role.id}>
                        <TableCell className="font-medium">{role.name}</TableCell>
                        <TableCell>{role.description}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <UserPlus className="h-4 w-4 text-muted-foreground" />
                            <span>{role.userCount} utilisateurs</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button variant="ghost" size="icon" title="Modifier">
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" title="Supprimer" 
                              className={role.name === 'Administrateur' ? 'opacity-50 cursor-not-allowed' : ''}>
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

            {/* Permissions section */}
            <div className="mt-8">
              <h2 className="text-xl font-semibold mb-4">Gestion des permissions</h2>
              <Card>
                <CardContent className="py-4">
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-lg font-medium mb-2">Permissions par module</h3>
                      <p className="text-muted-foreground mb-4">Configurez les permissions détaillées pour chaque rôle.</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      <Card>
                        <CardHeader className="pb-2">
                          <CardTitle className="text-base">Gestion des Tâches</CardTitle>
                          <CardDescription>Permissions liées aux tâches</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-2">
                            {permissions.filter(p => p.module === 'tasks').map(permission => (
                              <div key={permission.id} className="flex items-center justify-between">
                                <Label htmlFor={permission.id} className="text-sm">{permission.name}</Label>
                                <Switch id={permission.id} defaultChecked={permission.enabled} />
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                      <Card>
                        <CardHeader className="pb-2">
                          <CardTitle className="text-base">Gestion des Demandes</CardTitle>
                          <CardDescription>Permissions liées aux demandes</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-2">
                            {permissions.filter(p => p.module === 'requests').map(permission => (
                              <div key={permission.id} className="flex items-center justify-between">
                                <Label htmlFor={permission.id} className="text-sm">{permission.name}</Label>
                                <Switch id={permission.id} defaultChecked={permission.enabled} />
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                      <Card>
                        <CardHeader className="pb-2">
                          <CardTitle className="text-base">Gestion des Utilisateurs</CardTitle>
                          <CardDescription>Permissions liées aux utilisateurs</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-2">
                            {permissions.filter(p => p.module === 'users').map(permission => (
                              <div key={permission.id} className="flex items-center justify-between">
                                <Label htmlFor={permission.id} className="text-sm">{permission.name}</Label>
                                <Switch id={permission.id} defaultChecked={permission.enabled} />
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button className="ml-auto">Enregistrer les modifications</Button>
                </CardFooter>
              </Card>
            </div>
          </TabsContent>

          {/* Customization Tab */}
          <TabsContent value="customization" className="space-y-6">
            <h2 className="text-xl font-semibold">Personnalisation de l'application</h2>
            
            {/* Request types section */}
            <Card>
              <CardHeader>
                <CardTitle>Types de demandes</CardTitle>
                <CardDescription>
                  Configurez les types de demandes disponibles dans l'application
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <div className="relative w-full sm:w-64">
                      <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input
                        type="search"
                        placeholder="Rechercher un type..."
                        className="pl-8 w-full"
                      />
                    </div>
                    <Button>
                      <Plus className="mr-2 h-4 w-4" />
                      Ajouter un type
                    </Button>
                  </div>
                  
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Nom du type</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Délai standard</TableHead>
                        <TableHead>Validation requise</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      <TableRow>
                        <TableCell className="font-medium">Demande de permis</TableCell>
                        <TableCell>Demande d'autorisation de construction</TableCell>
                        <TableCell>15 jours</TableCell>
                        <TableCell>
                          <Switch defaultChecked />
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button variant="ghost" size="icon">
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="font-medium">Réclamation</TableCell>
                        <TableCell>Réclamation concernant un service</TableCell>
                        <TableCell>7 jours</TableCell>
                        <TableCell>
                          <Switch defaultChecked />
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button variant="ghost" size="icon">
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="font-medium">Information</TableCell>
                        <TableCell>Demande d'information simple</TableCell>
                        <TableCell>3 jours</TableCell>
                        <TableCell>
                          <Switch />
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button variant="ghost" size="icon">
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
            
            {/* Notification settings */}
            <Card>
              <CardHeader>
                <CardTitle>Paramètres de notification</CardTitle>
                <CardDescription>
                  Configurez les notifications envoyées aux utilisateurs
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                    <div>
                      <h3 className="text-lg font-medium">Types de notification</h3>
                      <p className="text-muted-foreground">
                        Activez ou désactivez les différents canaux de notification
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-muted-foreground" />
                        <Label>Email</Label>
                      </div>
                      <div className="flex items-center gap-2">
                        <Bell className="h-4 w-4 text-muted-foreground" />
                        <Label>Push</Label>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4 text-muted-foreground" />
                        <Label>SMS</Label>
                      </div>
                    </div>
                  </div>
                  
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[250px]">Événement</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead className="w-[80px] text-center">Email</TableHead>
                        <TableHead className="w-[80px] text-center">Push</TableHead>
                        <TableHead className="w-[80px] text-center">SMS</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {notificationTypes.map(notification => (
                        <TableRow key={notification.id}>
                          <TableCell className="font-medium">{notification.name}</TableCell>
                          <TableCell>{notification.description}</TableCell>
                          <TableCell className="text-center">
                            <Switch defaultChecked={notification.emailEnabled} />
                          </TableCell>
                          <TableCell className="text-center">
                            <Switch defaultChecked={notification.pushEnabled} />
                          </TableCell>
                          <TableCell className="text-center">
                            <Switch defaultChecked={notification.smsEnabled} />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
              <CardFooter>
                <Button className="ml-auto">Enregistrer les modifications</Button>
              </CardFooter>
            </Card>
          </TabsContent>

          {/* Security Tab */}
          <TabsContent value="security" className="space-y-6">
            <h2 className="text-xl font-semibold">Sécurité et accès</h2>
            
            {/* Security settings */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Paramètres d'authentification</CardTitle>
                  <CardDescription>
                    Configurez les options de sécurité pour les connexions
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Authentification à deux facteurs</p>
                      <p className="text-sm text-muted-foreground">
                        Exiger une vérification supplémentaire lors de la connexion
                      </p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Délai d'expiration de session</p>
                      <p className="text-sm text-muted-foreground">
                        Déconnecter les utilisateurs après une période d'inactivité
                      </p>
                    </div>
                    <Select defaultValue="30">
                      <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Sélectionner" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="15">15 minutes</SelectItem>
                        <SelectItem value="30">30 minutes</SelectItem>
                        <SelectItem value="60">1 heure</SelectItem>
                        <SelectItem value="120">2 heures</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Complexité du mot de passe</p>
                      <p className="text-sm text-muted-foreground">
                        Exigences minimales pour les mots de passe
                      </p>
                    </div>
                    <Select defaultValue="medium">
                      <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Sélectionner" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Basique</SelectItem>
                        <SelectItem value="medium">Standard</SelectItem>
                        <SelectItem value="high">Élevée</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button className="w-full">Mettre à jour les paramètres de sécurité</Button>
                </CardFooter>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle>Sauvegarde et restauration</CardTitle>
                  <CardDescription>
                    Gérez les sauvegardes de données et options de restauration
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <p className="font-medium">Sauvegarde automatique</p>
                    <p className="text-sm text-muted-foreground">
                      Fréquence des sauvegardes automatiques du système
                    </p>
                    <Select defaultValue="daily">
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="hourly">Toutes les heures</SelectItem>
                        <SelectItem value="daily">Quotidienne</SelectItem>
                        <SelectItem value="weekly">Hebdomadaire</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Dernière sauvegarde</p>
                      <p className="text-sm text-muted-foreground">
                        01/05/2023 04:30
                      </p>
                    </div>
                    <Button variant="outline" onClick={() => setShowBackupConfirm(true)}>
                      <Save className="mr-2 h-4 w-4" />
                      Sauvegarder maintenant
                    </Button>
                  </div>
                </CardContent>
                <CardFooter className="flex flex-col space-y-2">
                  <Button variant="outline" className="w-full">
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Restaurer une sauvegarde
                  </Button>
                  <Button variant="destructive" className="w-full" onClick={() => setShowResetConfirm(true)}>
                    <AlertTriangle className="mr-2 h-4 w-4" />
                    Réinitialiser l'application
                  </Button>
                </CardFooter>
              </Card>
            </div>
            
            {/* Security logs */}
            <Card>
              <CardHeader>
                <CardTitle>Journaux de sécurité</CardTitle>
                <CardDescription>
                  Suivez les activités de connexion et les actions sensibles
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Utilisateur</TableHead>
                      <TableHead>Action</TableHead>
                      <TableHead>Adresse IP</TableHead>
                      <TableHead>Date et heure</TableHead>
                      <TableHead>Statut</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {securityLogs.map(log => (
                      <TableRow key={log.id}>
                        <TableCell>{log.user}</TableCell>
                        <TableCell>{log.action}</TableCell>
                        <TableCell>{log.ip}</TableCell>
                        <TableCell>{log.timestamp}</TableCell>
                        <TableCell>{getStatusBadge(log.status)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
              <CardFooter>
                <Button variant="outline" className="w-full">
                  Afficher tous les logs
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>
        </Tabs>
        
        {/* Backup confirmation dialog */}
        <Dialog open={showBackupConfirm} onOpenChange={setShowBackupConfirm}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Créer une sauvegarde</DialogTitle>
              <DialogDescription>
                Vous êtes sur le point de créer une sauvegarde complète de toutes les données du système.
                Cette opération peut prendre quelques minutes.
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
              <div className="flex items-center gap-2 p-3 bg-blue-50 text-blue-700 rounded-md">
                <Database className="h-4 w-4" />
                <p>La sauvegarde inclura tous les utilisateurs, tâches, demandes et paramètres actuels.</p>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowBackupConfirm(false)}>Annuler</Button>
              <Button onClick={() => setShowBackupConfirm(false)}>
                Créer la sauvegarde
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        
        {/* Reset confirmation dialog */}
        <Dialog open={showResetConfirm} onOpenChange={setShowResetConfirm}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="text-red-600">Réinitialiser l'application</DialogTitle>
              <DialogDescription>
                Attention ! Cette action est irréversible et supprimera toutes les données de l'application.
                Êtes-vous absolument sûr de vouloir continuer ?
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
              <div className="flex items-center gap-2 p-3 bg-red-50 text-red-700 rounded-md">
                <AlertTriangle className="h-4 w-4" />
                <p>Toutes les données seront définitivement supprimées. Cette action ne peut pas être annulée.</p>
              </div>
              <div className="mt-4">
                <Label htmlFor="confirm">Tapez "RÉINITIALISER" pour confirmer</Label>
                <Input id="confirm" className="mt-1" placeholder="RÉINITIALISER" />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowResetConfirm(false)}>Annuler</Button>
              <Button variant="destructive" onClick={() => setShowResetConfirm(false)}>
                Réinitialiser l'application
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
};

export default AdminSettings;
