import React, { useState, useEffect } from "react";
import { Menu, Search, Bell, User, ChevronDown, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Link } from "react-router-dom";
import { authService } from "@/services/auth.service";

interface AdminHeaderProps {
  title: string;
  onMenuClick: () => void;
}

const AdminHeader = ({ title, onMenuClick }: AdminHeaderProps) => {
  const [searchValue, setSearchValue] = useState("");
  const [adminName, setAdminName] = useState("Admin");

  // Charger le profil utilisateur
  useEffect(() => {
    const loadUserProfile = async () => {
      try {
        const profile = await authService.getProfile();
        const name = profile.name || "";
        setAdminName(name.trim() || "Admin");
      } catch (error) {
        console.error("Erreur lors du chargement du profil:", error);
      }
    };

    loadUserProfile();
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
          <h1 className="text-xl font-semibold text-gray-800">{title}</h1>
        </div>

        <div className="flex items-center gap-2 md:gap-4">
          <div className="relative hidden md:block w-64">
            <Search
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
              size={18}
            />
            <Input
              type="text"
              placeholder="Rechercher..."
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              className="pl-10 pr-4 h-9 text-sm focus-visible:ring-primary"
            />
          </div>

          <Button variant="ghost" size="icon" className="relative">
            <Bell size={20} />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="gap-2">
                <User size={18} />
                <span className="hidden md:inline-block">{adminName}</span>
                <ChevronDown size={16} className="text-gray-500" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuItem asChild>
                <Link
                  to="/admin/settings"
                  className="flex items-center cursor-pointer"
                >
                  <User size={16} className="mr-2" />
                  Profil admin
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link
                  to="/login"
                  className="flex items-center cursor-pointer text-red-500 focus:text-red-500"
                >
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

export default AdminHeader;
