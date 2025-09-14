import { io, Socket } from 'socket.io-client';
import { Message } from './message.service';

class WebSocketService {
  private socket: Socket | null = null;
  private isConnected = false;
  private reconnectInterval: NodeJS.Timeout | null = null;
  private shouldStayConnected = false;

  // Initialiser la connexion WebSocket permanente
  connect(): void {
    if (this.socket?.connected) {
      return;
    }

    this.shouldStayConnected = true;
    this.createConnection();
  }

  private createConnection(): void {
    if (this.socket) {
      this.socket.removeAllListeners();
      this.socket.disconnect();
    }

    this.socket = io('/', {
      transports: ['websocket'],
      autoConnect: true,
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: Infinity, // Tentatives infinies
      timeout: 20000,
      forceNew: true
    });

    this.socket.on('connect', () => {
      console.log('✅ WebSocket connecté:', this.socket?.id);
      this.isConnected = true;
      
      // Arrêter le timer de reconnexion manuelle si il existe
      if (this.reconnectInterval) {
        clearInterval(this.reconnectInterval);
        this.reconnectInterval = null;
      }
    });

    this.socket.on('disconnect', (reason) => {
      console.log('❌ WebSocket déconnecté. Raison:', reason);
      this.isConnected = false;
      
      // Si on doit rester connecté et que la déconnexion n'est pas volontaire
      if (this.shouldStayConnected && reason !== 'io client disconnect') {
        this.startReconnectionTimer();
      }
    });

    this.socket.on('connect_error', (error) => {
      console.error('❌ Erreur de connexion WebSocket:', error);
      
      // Démarrer la reconnexion manuelle si nécessaire
      if (this.shouldStayConnected) {
        this.startReconnectionTimer();
      }
    });

    this.socket.on('reconnect', (attemptNumber) => {
      console.log('🔄 WebSocket reconnecté après', attemptNumber, 'tentatives');
    });

    this.socket.on('reconnect_attempt', (attemptNumber) => {
      console.log('🔄 Tentative de reconnexion WebSocket #', attemptNumber);
    });

    this.socket.on('reconnect_error', (error) => {
      console.error('❌ Erreur de reconnexion WebSocket:', error);
    });
  }

  private startReconnectionTimer(): void {
    if (this.reconnectInterval) {
      return; // Timer déjà en cours
    }

    console.log('🔄 Démarrage du timer de reconnexion manuelle...');
    this.reconnectInterval = setInterval(() => {
      if (!this.isConnected && this.shouldStayConnected) {
        console.log('🔄 Tentative de reconnexion manuelle...');
        this.createConnection();
      }
    }, 3000); // Essayer de se reconnecter toutes les 3 secondes
  }

  // Déconnecter le WebSocket (seulement quand l'utilisateur se déconnecte)
  disconnect(): void {
    console.log('🔌 Déconnexion volontaire du WebSocket');
    this.shouldStayConnected = false;
    
    if (this.reconnectInterval) {
      clearInterval(this.reconnectInterval);
      this.reconnectInterval = null;
    }
    
    if (this.socket) {
      this.socket.removeAllListeners();
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
    }
  }



  // Rejoindre une collaboration
  joinCollaboration(collaborationId: string): void {
    if (this.socket && this.isConnected) {
      this.socket.emit('join-collaboration', collaborationId);
    }
  }

  // Quitter une collaboration
  leaveCollaboration(collaborationId: string): void {
    if (this.socket && this.isConnected) {
      this.socket.emit('leave-collaboration', collaborationId);
    }
  }

  // Écouter les nouveaux messages
  onNewMessage(callback: (message: Message) => void): void {
    if (this.socket) {
      this.socket.on('new-message', callback);
    }
  }

  // Arrêter d'écouter les nouveaux messages
  offNewMessage(): void {
    if (this.socket) {
      this.socket.off('new-message');
    }
  }

  // Écouter les mises à jour de collaboration
  onCollaborationUpdate(callback: (data: any) => void): void {
    if (this.socket) {
      this.socket.on('collaboration-updated', callback);
    }
  }

  // Arrêter d'écouter les mises à jour de collaboration
  offCollaborationUpdate(): void {
    if (this.socket) {
      this.socket.off('collaboration-updated');
    }
  }

  // Écouter les mises à jour de tâches
  onTaskUpdate(callback: (data: any) => void): void {
    if (this.socket) {
      this.socket.on('task-updated', callback);
    }
  }

  // Arrêter d'écouter les mises à jour de tâches
  offTaskUpdate(): void {
    if (this.socket) {
      this.socket.off('task-updated');
    }
  }

  // Écouter les mises à jour de demandes
  onDemandeUpdate(callback: (data: any) => void): void {
    if (this.socket) {
      this.socket.on('demande-updated', callback);
    }
  }

  // Arrêter d'écouter les mises à jour de demandes
  offDemandeUpdate(): void {
    if (this.socket) {
      this.socket.off('demande-updated');
    }
  }

  // Alias pour listenForDemandeUpdated
  listenForDemandeUpdated(callback: (data: any) => void): void {
    this.onDemandeUpdate(callback);
  }

  // Alias pour stopListeningForDemandeUpdated
  stopListeningForDemandeUpdated(): void {
    this.offDemandeUpdate();
  }

  // Écouter les notifications d'invitation
  onUserNotification(callback: (data: any) => void): void {
    if (this.socket) {
      this.socket.on('user-notification', callback);
    }
  }

  // Arrêter d'écouter les notifications d'invitation
  offUserNotification(): void {
    if (this.socket) {
      this.socket.off('user-notification');
    }
  }

  // Écouter les créations d'utilisateur
  onUserCreated(callback: (data: any) => void): void {
    if (this.socket) {
      this.socket.on('user-created', callback);
    }
  }

  // Arrêter d'écouter les créations d'utilisateur
  offUserCreated(): void {
    if (this.socket) {
      this.socket.off('user-created');
    }
  }

  // Vérifier si connecté
  isSocketConnected(): boolean {
    return this.isConnected && this.socket?.connected === true;
  }

  // Méthode pour forcer la reconnexion
  forceReconnect(): void {
    console.log('🔄 Reconnexion forcée du WebSocket');
    if (this.socket) {
      this.socket.disconnect();
    }
    this.shouldStayConnected = true;
    this.connect();
  }

  // Obtenir l'instance du socket
  getSocket(): Socket | null {
    return this.socket;
  }
}

// Instance singleton
const webSocketService = new WebSocketService();
export default webSocketService;