import React, { useEffect, useRef } from 'react';
import webSocketService from '@/services/websocket.service';
import { authService } from '@/services/auth.service';

interface WebSocketProviderProps {
  children: React.ReactNode;
}

const WebSocketProvider: React.FC<WebSocketProviderProps> = ({ children }) => {
  const hasInitialized = useRef(false);

  useEffect(() => {
    // Éviter la double initialisation en mode développement
    if (hasInitialized.current) {
      return;
    }
    hasInitialized.current = true;

    // Fonction pour initialiser la connexion WebSocket
    const initializeWebSocket = () => {
      const token = localStorage.getItem('token');
      
      if (token && authService.isAuthenticated()) {
        console.log('🚀 Initialisation de la connexion WebSocket globale');
        webSocketService.connect();
      }
    };

    // Initialiser immédiatement si l'utilisateur est connecté
    initializeWebSocket();

    // Écouter les changements d'authentification
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'token') {
        if (e.newValue) {
          // Token ajouté - se connecter
          console.log('🔑 Token détecté - connexion WebSocket');
          webSocketService.connect();
        } else {
          // Token supprimé - se déconnecter
          console.log('🔑 Token supprimé - déconnexion WebSocket');
          webSocketService.disconnect();
        }
      }
    };

    // Écouter les changements de visibilité de la page
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        // Page redevient visible - vérifier la connexion
        const token = localStorage.getItem('token');
        if (token && authService.isAuthenticated() && !webSocketService.isSocketConnected()) {
          console.log('👁️ Page visible - reconnexion WebSocket');
          webSocketService.forceReconnect();
        }
      }
    };

    // Écouter les événements de connexion réseau
    const handleOnline = () => {
      const token = localStorage.getItem('token');
      if (token && authService.isAuthenticated()) {
        console.log('🌐 Connexion réseau rétablie - reconnexion WebSocket');
        webSocketService.forceReconnect();
      }
    };

    const handleOffline = () => {
      console.log('🌐 Connexion réseau perdue');
    };

    // Ajouter les écouteurs d'événements
    window.addEventListener('storage', handleStorageChange);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Nettoyage lors du démontage
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      
      // Ne pas déconnecter le WebSocket ici car on veut qu'il reste connecté
      // La déconnexion se fera seulement lors de la déconnexion de l'utilisateur
    };
  }, []);

  return <>{children}</>;
};

export default WebSocketProvider;