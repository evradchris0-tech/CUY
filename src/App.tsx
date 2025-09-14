
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import WebSocketProvider from "./components/WebSocketProvider";
import Index from "./pages/Index";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import Dashboard from "./pages/Dashboard";
import MesDemandes from "./pages/MesDemandes";
import MesTaches from "./pages/MesTaches";
import Notifications from "./pages/Notifications";
import Parametres from "./pages/Parametres";
import Collaboration from "./pages/Collaboration";

// Admin pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminRequests from "./pages/admin/AdminRequests";
import AdminTasks from "./pages/admin/AdminTasks";
import AdminCollaboration from "./pages/admin/AdminCollaboration";
import AdminSettings from "./pages/admin/AdminSettings";
import ServiceHierarchy from "./pages/admin/ServiceHierarchy";
import UserHierarchy from "./pages/admin/UserHierarchy";
import { AdminRoute, SuperAdminRoute } from "./components/ProtectedRoute";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <WebSocketProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
          {/* Client Routes */}
          <Route path="/" element={<Login />} />
          <Route path="/home" element={<Index />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/mes-demandes" element={<MesDemandes />} />
          <Route path="/mes-taches" element={<MesTaches />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/parametres" element={<Parametres />} />
          <Route path="/collaboration" element={<Collaboration />} />
          
          {/* Admin Routes */}
          <Route path="/admin/dashboard" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
          <Route path="/admin/users" element={<AdminRoute><AdminUsers /></AdminRoute>} />
          <Route path="/admin/requests" element={<AdminRoute><AdminRequests /></AdminRoute>} />
          <Route path="/admin/tasks" element={<AdminRoute><AdminTasks /></AdminRoute>} />
          <Route path="/admin/collaboration" element={<AdminRoute><AdminCollaboration /></AdminRoute>} />
          <Route path="/admin/settings" element={<AdminRoute><AdminSettings /></AdminRoute>} />
          <Route path="/admin/service-hierarchy" element={<SuperAdminRoute><ServiceHierarchy /></SuperAdminRoute>} />
          <Route path="/admin/user-hierarchy" element={<AdminRoute><UserHierarchy /></AdminRoute>} />
          
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </WebSocketProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
