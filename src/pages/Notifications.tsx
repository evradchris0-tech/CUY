
import React, { useState, useEffect } from 'react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { 
  Bell, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  MessageSquare,
  CheckCheck,
  Filter,
  Trash2,
  Check,
  Users
} from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import notificationService, { Notification } from '@/services/notification.service';

// Interface déplacée vers le service

const typeConfig = {
  task: { 
    label: 'Nouvelle tâche', 
    icon: <Bell className="text-blue-500" />, 
    color: 'bg-blue-100 text-blue-700 hover:bg-blue-100',
    description: 'Une nouvelle tâche vous a été assignée.'
  },
  request: { 
    label: 'Mise à jour demande', 
    icon: <CheckCircle2 className="text-green-500" />, 
    color: 'bg-green-100 text-green-700 hover:bg-green-100',
    description: 'Une mise à jour concernant votre demande est disponible.'
  },
  message: { 
    label: 'Message', 
    icon: <MessageSquare className="text-purple-500" />, 
    color: 'bg-purple-100 text-purple-700 hover:bg-purple-100',
    description: 'Vous avez reçu un nouveau message.'
  },
  deadline: { 
    label: 'Échéance proche', 
    icon: <Clock className="text-amber-500" />, 
    color: 'bg-amber-100 text-amber-700 hover:bg-amber-100',
    description: 'Une tâche a une échéance proche.'
  },
  collaboration: { 
    label: 'Collaboration', 
    icon: <Users className="text-indigo-500" />, 
    color: 'bg-indigo-100 text-indigo-700 hover:bg-indigo-100',
    description: 'Mise à jour concernant une collaboration.'
  },
};

// Les données sont maintenant chargées depuis l'API

const Notifications = () => {
  const [typeFilter, setTypeFilter] = useState('tous');
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  // Charger les notifications au montage du composant
  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const data = await notificationService.getNotifications();
      setNotifications(data);
    } catch (error) {
      console.error('Erreur lors du chargement des notifications:', error);
      toast({
        title: "Erreur",
        description: "Impossible de charger les notifications",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleTypeFilter = (value: string) => {
    setTypeFilter(value);
  };

  const handleMarkAsRead = async (id: string) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications(
        notifications.map(notif => 
          notif.id === id ? { ...notif, status: 'read' } : notif
        )
      );
      toast({
        title: "Notification marquée comme lue",
      });
    } catch (error) {
      console.error('Erreur lors du marquage comme lu:', error);
      toast({
        title: "Erreur",
        description: "Impossible de marquer la notification comme lue",
        variant: "destructive"
      });
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications(
        notifications.map(notif => ({ ...notif, status: 'read' }))
      );
      toast({
        title: "Toutes les notifications marquées comme lues",
      });
    } catch (error) {
      console.error('Erreur lors du marquage de toutes les notifications:', error);
      toast({
        title: "Erreur",
        description: "Impossible de marquer toutes les notifications comme lues",
        variant: "destructive"
      });
    }
  };

  const handleDeleteNotification = async (id: string) => {
    try {
      await notificationService.deleteNotification(id);
      setNotifications(
        notifications.filter(notif => notif.id !== id)
      );
      toast({
        title: "Notification supprimée",
      });
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
      toast({
        title: "Erreur",
        description: "Impossible de supprimer la notification",
        variant: "destructive"
      });
    }
  };

  const filteredNotifications = notifications.filter(notification => {
    if (typeFilter === 'tous') return true;
    if (typeFilter === 'unread' && notification.status === 'unread') return true;
    return notification.type === typeFilter;
  });

  const unreadCount = notifications.filter(n => n.status === 'unread').length;

  return (
    <DashboardLayout title="Notifications">
      <div className="space-y-6">
        {/* 3.1 En-tête de la page */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            Notifications
            {unreadCount > 0 && (
              <Badge variant="secondary" className="ml-2">
                {unreadCount} non lue{unreadCount > 1 ? 's' : ''}
              </Badge>
            )}
          </h1>
          <div className="flex gap-2 w-full sm:w-auto">
            <div className="w-full sm:w-auto">
              <Select onValueChange={handleTypeFilter} defaultValue="tous">
                <SelectTrigger className="w-full sm:w-[180px]">
                  <SelectValue placeholder="Filtrer par type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="tous">Tous les types</SelectItem>
                  <SelectItem value="unread">Non lues</SelectItem>
                  <SelectItem value="task">Tâches</SelectItem>
                  <SelectItem value="request">Demandes</SelectItem>
                  <SelectItem value="message">Messages</SelectItem>
                  <SelectItem value="deadline">Échéances</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button 
              variant="outline" 
              onClick={handleMarkAllAsRead}
              disabled={unreadCount === 0}
            >
              <CheckCheck size={16} className="mr-2" />
              Tout marquer comme lu
            </Button>
          </div>
        </div>

        {/* 3.2 & 3.3 Liste des notifications et options d'interaction */}
        <Card>
          <CardContent className="p-0">
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-3"></div>
                <p className="text-muted-foreground">Chargement des notifications...</p>
              </div>
            ) : filteredNotifications.length > 0 ? (
              <ul className="divide-y">
                {filteredNotifications.map((notification) => (
                  <li 
                    key={notification.id} 
                    className={cn(
                      "p-4 hover:bg-muted/50 transition-colors",
                      notification.status === 'unread' ? "bg-blue-50" : ""
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <div className={cn(
                        "p-2 rounded-full flex-shrink-0 mt-1",
                        notification.type === 'task' ? "bg-blue-100" :
                        notification.type === 'request' ? "bg-green-100" :
                        notification.type === 'message' ? "bg-purple-100" : "bg-amber-100"
                      )}>
                        {typeConfig[notification.type].icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="font-medium">{notification.title}</h3>
                            <p className="text-sm text-muted-foreground mt-1">{notification.message}</p>
                            <div className="flex items-center gap-2 mt-2">
                              <Badge 
                                variant="outline" 
                                className={cn(
                                  "font-normal text-xs", 
                                  typeConfig[notification.type].color
                                )}
                              >
                                {typeConfig[notification.type].label}
                              </Badge>
                              <span className="text-xs text-muted-foreground">{notification.timestamp}</span>
                            </div>
                          </div>
                          <div className="flex space-x-1 ml-2">
                            {notification.status === 'unread' && (
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                onClick={() => handleMarkAsRead(notification.id)}
                                title="Marquer comme lu"
                              >
                                <Check size={16} />
                              </Button>
                            )}
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              onClick={() => handleDeleteNotification(notification.id)}
                              title="Supprimer"
                            >
                              <Trash2 size={16} />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Bell className="mx-auto h-10 w-10 text-muted-foreground/50 mb-3" />
                <p>Aucune notification correspondant aux critères.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default Notifications;
