
import React, { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Users, 
  FileText, 
  CheckSquare, 
  Clock, 
  CheckCircle, 
  XCircle 
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import dashboardService, { DashboardStats, RecentDemande, RecentTask, PerformanceData } from '@/services/dashboard.service';

const StatCard = ({ title, value, icon, color }: { title: string, value: string, icon: React.ReactNode, color: string }) => (
  <Card>
    <CardContent className="p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <h3 className="text-2xl font-bold mt-1">{value}</h3>
        </div>
        <div className={`p-3 rounded-full ${color}`}>
          {icon}
        </div>
      </div>
    </CardContent>
  </Card>
);

const AdminDashboard = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentRequests, setRecentRequests] = useState<RecentDemande[]>([]);
  const [recentTasks, setRecentTasks] = useState<RecentTask[]>([]);
  const [performanceData, setPerformanceData] = useState<PerformanceData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [dashboardStats, demandes, tasks, performance] = await Promise.all([
          dashboardService.getDashboardStats(),
          dashboardService.getRecentDemandes(5),
          dashboardService.getRecentTasks(5),
          dashboardService.getPerformanceData(6)
        ]);
        
        setStats(dashboardStats);
        setRecentRequests(demandes);
        setRecentTasks(tasks);
        setPerformanceData(performance);
        setError(null);
      } catch (err) {
        console.error('Erreur lors du chargement des données:', err);
        setError('Erreur lors du chargement des données');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <AdminLayout title="Tableau de Bord Administrateur">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Chargement...</div>
        </div>
      </AdminLayout>
    );
  }

  if (error) {
    return (
      <AdminLayout title="Tableau de Bord Administrateur">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg text-red-600">{error}</div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Tableau de Bord Administrateur">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        <StatCard 
          title="Utilisateurs actifs" 
          value={stats?.users?.total_users?.toString() || '0'} 
          icon={<Users size={24} className="text-blue-600" />} 
          color="bg-blue-100" 
        />
        <StatCard 
          title="Demandes en cours" 
          value={stats?.demandes.en_cours.toString() || '0'} 
          icon={<FileText size={24} className="text-amber-600" />} 
          color="bg-amber-100" 
        />
        <StatCard 
          title="Tâches assignées" 
          value={stats?.taches.total.toString() || '0'} 
          icon={<CheckSquare size={24} className="text-green-600" />} 
          color="bg-green-100" 
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Statut des demandes</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex items-center justify-between py-2">
              <div className="flex items-center">
                <Clock size={18} className="text-amber-500 mr-2" />
                <span>En attente</span>
              </div>
              <span className="font-semibold">{stats?.demandes.en_attente || 0}</span>
            </div>
            <div className="flex items-center justify-between py-2">
              <div className="flex items-center">
                <CheckCircle size={18} className="text-green-500 mr-2" />
                <span>Terminées</span>
              </div>
              <span className="font-semibold">{stats?.demandes.terminees || 0}</span>
            </div>
            <div className="flex items-center justify-between py-2">
              <div className="flex items-center">
                <FileText size={18} className="text-blue-500 mr-2" />
                <span>Total</span>
              </div>
              <span className="font-semibold">{stats?.demandes.total || 0}</span>
            </div>
          </CardContent>
        </Card>
        
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Performance mensuelle</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={performanceData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip 
                    formatter={(value, name) => [
                      value, 
                      name === 'tasks' ? 'Tâches terminées' : 'Demandes terminées'
                    ]}
                  />
                  <Bar dataKey="tasks" fill="#4f46e5" name="tasks" />
                  <Bar dataKey="demandes" fill="#10b981" name="demandes" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Dernières demandes</CardTitle>
            <Button variant="outline" size="sm">Voir tout</Button>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Titre</TableHead>
                  <TableHead>Demandeur</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentRequests.map((request) => (
                  <TableRow key={request.id}>
                    <TableCell className="font-medium">REQ-{request.id}</TableCell>
                    <TableCell>{request.subject}</TableCell>
                    <TableCell>{request.user_name}</TableCell>
                    <TableCell>
                      <span 
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          request.status === 'en_attente' ? 'bg-amber-100 text-amber-800' : 
                          request.status === 'en_cours' ? 'bg-blue-100 text-blue-800' : 
                          request.status === 'terminee' ? 'bg-green-100 text-green-800' : 
                          'bg-red-100 text-red-800'
                        }`}
                      >
                        {request.status === 'en_attente' ? 'En attente' :
                         request.status === 'en_cours' ? 'En cours' :
                         request.status === 'terminee' ? 'Terminée' : request.status}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm">Détails</Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Dernières tâches assignées</CardTitle>
            <Button variant="outline" size="sm">Voir tout</Button>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Titre</TableHead>
                  <TableHead>Assignée à</TableHead>
                  <TableHead>Priorité</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentTasks.map((task) => (
                  <TableRow key={task.id}>
                    <TableCell className="font-medium">TASK-{task.id}</TableCell>
                    <TableCell>{task.title}</TableCell>
                    <TableCell>{task.assigned_to_name}</TableCell>
                    <TableCell>
                      <span 
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          task.priority === 'elevee' ? 'bg-red-100 text-red-800' : 
                          task.priority === 'moyenne' ? 'bg-amber-100 text-amber-800' : 
                          'bg-green-100 text-green-800'
                        }`}
                      >
                        {task.priority === 'elevee' ? 'Élevée' :
                         task.priority === 'moyenne' ? 'Moyenne' :
                         task.priority === 'basse' ? 'Basse' : task.priority}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm">Détails</Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
