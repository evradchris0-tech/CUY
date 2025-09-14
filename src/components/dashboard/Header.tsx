
import React, { useState, useEffect } from 'react';
import { 
  Menu, 
  Search, 
  Bell, 
  User,
  Settings,
  LogOut,
  ChevronDown
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Link } from 'react-router-dom';
import notificationService from '@/services/notification.service';
import { authService } from '@/services/auth.service';

interface HeaderProps {
  title: string;
  onMenuClick: () => void;
}

const Header = ({ title, onMenuClick }: HeaderProps) => {
  const [searchValue, setSearchValue] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);
  const [userName, setUserName] = useState('Utilisateur');

  // Charger le nombre de notifications non lues et le profil utilisateur
  useEffect(() => {
    const loadData = async () => {
      try {
        // Charger le profil utilisateur
        const profile = await authService.getProfile();
        const name = profile.name || '';
        setUserName(name.trim() || 'Utilisateur');
        
        // Charger le nombre de notifications non lues
        const count = await notificationService.getUnreadCount();
        setUnreadCount(count);
      } catch (error) {
        console.error('Erreur lors du chargement des données:', error);
      }
    };

    loadData();
    
    // Actualiser le compteur de notifications toutes les 30 secondes
    const interval = setInterval(async () => {
      try {
        const count = await notificationService.getUnreadCount();
        setUnreadCount(count);
      } catch (error) {
        console.error('Erreur lors du chargement du nombre de notifications non lues:', error);
      }
    }, 30000);
    
    return () => clearInterval(interval);
  }, []);
  
  return (
    <header className="sticky top-0 z-10 bg-white border-b shadow-sm">
      <div className="flex items-center justify-between h-16 px-4 md:px-6">
        <div className="flex items-center">
          <Button 
            variant="ghost" 
            size="icon"
            onClick={onMenuClick}
            className="mr-2 md:hidden"
          >
            <Menu size={20} />
          </Button>
          <h1 className="text-xl font-semibold text-gray-800">
            {title === "Tableau de bord" ? `Bienvenue, ${userName}` : title}
          </h1>
        </div>
        
        <div className="flex items-center gap-2 md:gap-4">
          <div className="relative hidden md:block w-64">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
            <Input
              type="text"
              placeholder="Rechercher..."
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              className="pl-10 pr-4 h-9 text-sm focus-visible:ring-primary"
            />
          </div>
          
          <Button variant="ghost" size="icon" className="relative" asChild>
            <Link to="/notifications">
              <Bell size={20} />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-medium">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </Link>
          </Button>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="gap-2">
                <User size={18} />
                <span className="hidden md:inline-block">{userName}</span>
                <ChevronDown size={16} className="text-gray-500" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuItem asChild>
                <Link to="/profil" className="flex items-center cursor-pointer">
                  <User size={16} className="mr-2" />
                  Mon profil
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/parametres" className="flex items-center cursor-pointer">
                  <Settings size={16} className="mr-2" />
                  Paramètres
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link to="/login" className="flex items-center cursor-pointer text-red-500 focus:text-red-500">
                  <LogOut size={16} className="mr-2" />
                  Se déconnecter
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
};

export default Header;
