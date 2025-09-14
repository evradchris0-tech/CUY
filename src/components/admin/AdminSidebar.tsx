import React from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  FileText,
  CheckSquare,
  MessagesSquare,
  Settings,
  LogOut,
  X,
  Building2,
  Network,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { authService } from "@/services/auth.service";

interface AdminSidebarProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

const AdminSidebar = ({ isOpen, setIsOpen }: AdminSidebarProps) => {
  const location = useLocation();
  const navigate = useNavigate();

  // Filtrer les éléments du menu selon les permissions hiérarchiques
  const allMenuItems = [
    {
      path: "/admin/dashboard",
      icon: LayoutDashboard,
      label: "Tableau de bord",
      roles: ["superadmin", "directeur", "sous_directeur", "chef_service"],
    },
    {
      path: "/admin/users",
      icon: Users,
      label: "Utilisateurs",
      roles: ["superadmin", "directeur", "sous_directeur", "chef_service"],
    },
    {
      path: "/admin/user-hierarchy",
      icon: Network,
      label: "Hiérarchie Utilisateurs",
      roles: ["superadmin", "directeur", "sous_directeur"],
    },
    {
      path: "/admin/service-hierarchy",
      icon: Building2,
      label: "Hiérarchie Services",
      roles: ["superadmin"],
    },
    {
      path: "/admin/requests",
      icon: FileText,
      label: "Demandes",
      roles: ["superadmin", "directeur", "sous_directeur", "chef_service"],
    },
    {
      path: "/admin/tasks",
      icon: CheckSquare,
      label: "Tâches",
      roles: ["superadmin", "directeur", "sous_directeur", "chef_service"],
    },
    {
      path: "/admin/collaboration",
      icon: MessagesSquare,
      label: "Collaboration",
      roles: ["superadmin", "directeur", "sous_directeur", "chef_service"],
    },
    {
      path: "/admin/settings",
      icon: Settings,
      label: "Paramètres",
      roles: ["superadmin", "directeur"],
    },
  ];

  const userRole = authService.getUserRole();
  const menuItems = allMenuItems.filter((item) =>
    item.roles.includes(userRole || "")
  );

  return (
    <>
      {/* Mobile sidebar backdrop */}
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
        <div className="flex items-center justify-between h-16 px-4 border-b border-sidebar-border">
          <Link to="/admin/dashboard" className="flex items-center">
            <img src="/logo-cuy.png" alt="CUY" className="h-12 w-auto mr-3" />
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden text-sidebar-foreground hover:bg-sidebar-accent"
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
              navigate("/");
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

export default AdminSidebar;
