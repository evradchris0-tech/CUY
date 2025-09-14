
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  FileText, 
  CheckSquare, 
  Users, 
  Bell, 
  Settings, 
  LogOut,
  X
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { authService } from '@/services/auth.service';

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

const Sidebar = ({ isOpen, setIsOpen }: SidebarProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  
  const menuItems = [
    { path: '/dashboard', icon: LayoutDashboard, label: 'Tableau de bord' },
    { path: '/mes-demandes', icon: FileText, label: 'Mes demandes' },
    { path: '/mes-taches', icon: CheckSquare, label: 'Mes tâches' },
    { path: '/collaboration', icon: Users, label: 'Collaboration' },
    { path: '/notifications', icon: Bell, label: 'Notifications' },
    { path: '/parametres', icon: Settings, label: 'Paramètres' },
  ];

  return (
    <>
      {/* Mobile sidebar */}
      <div 
        className={cn(
          "fixed inset-0 z-50 bg-black/80 md:hidden transition-opacity duration-200",
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={() => setIsOpen(false)}
      />
      
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 bg-white border-r shadow-lg transition-transform duration-300 ease-in-out md:translate-x-0 md:static md:shadow-none",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex items-center justify-between h-16 px-4 border-b">
          <Link to="/dashboard" className="flex items-center">
            <span className="text-xl font-bold text-primary">CUY</span>
          </Link>
          <Button 
            variant="ghost" 
            size="icon" 
            className="md:hidden" 
            onClick={() => setIsOpen(false)}
          >
            <X size={20} />
          </Button>
        </div>
        
        <nav className="p-4 space-y-1">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "flex items-center px-4 py-3 text-sm rounded-md transition-colors",
                  isActive 
                    ? "bg-primary text-primary-foreground" 
                    : "text-gray-600 hover:bg-gray-100"
                )}
              >
                <item.icon size={18} className="mr-3" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t">
          <button
            onClick={() => {
              authService.logout();
              navigate('/');
            }}
            className="flex items-center px-4 py-3 text-sm text-gray-600 rounded-md hover:bg-gray-100 transition-colors w-full"
          >
            <LogOut size={18} className="mr-3" />
            Se déconnecter
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
