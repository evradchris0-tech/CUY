import React from 'react';
import { Navigate } from 'react-router-dom';
import { authService } from '@/services/auth.service';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRoles?: string[];
  requireAuth?: boolean;
  fallbackPath?: string;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiredRoles = [],
  requireAuth = true,
  fallbackPath = '/'
}) => {
  // Vérifier si l'utilisateur est authentifié
  if (requireAuth && !authService.isAuthenticated()) {
    return <Navigate to={fallbackPath} replace />;
  }

  // Vérifier si l'utilisateur a les rôles requis
  if (requiredRoles.length > 0) {
    const userRole = authService.getUserRole();
    
    if (!userRole || !requiredRoles.includes(userRole)) {
      // Rediriger vers le dashboard approprié selon le rôle
      const redirectPath = authService.canAccessAdminPanel() ? '/admin/dashboard' : '/dashboard';
      return <Navigate to={redirectPath} replace />;
    }
  }

  return <>{children}</>;
};

export default ProtectedRoute;

// Composants spécialisés pour différents niveaux d'accès
export const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ProtectedRoute requiredRoles={['superadmin', 'directeur', 'sous_directeur', 'chef_service']} fallbackPath="/dashboard">
    {children}
  </ProtectedRoute>
);

export const SuperAdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ProtectedRoute requiredRoles={['superadmin']} fallbackPath="/admin/dashboard">
    {children}
  </ProtectedRoute>
);

export const DirecteurRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ProtectedRoute requiredRoles={['superadmin', 'directeur']} fallbackPath="/dashboard">
    {children}
  </ProtectedRoute>
);

export const ManagerRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ProtectedRoute requiredRoles={['superadmin', 'directeur', 'sous_directeur', 'chef_service']} fallbackPath="/dashboard">
    {children}
  </ProtectedRoute>
);