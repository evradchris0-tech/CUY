
import React, { useState, useEffect } from 'react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import StatCard from '@/components/dashboard/StatCard';
import RecentRequests from '@/components/dashboard/RecentRequests';
import AssignedTasks from '@/components/dashboard/AssignedTasks';
import RecentCollaboration from '@/components/dashboard/RecentCollaboration';
import { Activity, FileText, CheckCircle, Clock } from 'lucide-react';
import dashboardService, { DashboardStats } from '@/services/dashboard.service';

const Dashboard = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const dashboardStats = await dashboardService.getDashboardStats();
        setStats(dashboardStats);
        setError(null);
      } catch (err) {
        console.error('Erreur lors du chargement des statistiques:', err);
        setError('Erreur lors du chargement des données');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <DashboardLayout title="Tableau de bord">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Chargement...</div>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout title="Tableau de bord">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg text-red-600">{error}</div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Tableau de bord">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard 
          title="Demandes en cours" 
          value={stats?.demandes.en_cours.toString() || '0'} 
          icon={<FileText className="text-amber-500" />} 
          trend={`${stats?.demandes.total || 0} au total`}
          color="bg-amber-50 border-amber-200"
        />
        <StatCard 
          title="Tâches en cours" 
          value={stats?.taches.en_cours.toString() || '0'} 
          icon={<Activity className="text-blue-500" />} 
          trend={`${stats?.taches.non_commencees || 0} non commencées`}
          color="bg-blue-50 border-blue-200"
        />
        <StatCard 
          title="Demandes en attente" 
          value={stats?.demandes.en_attente.toString() || '0'} 
          icon={<CheckCircle className="text-green-500" />} 
          trend={`${stats?.demandes.terminees || 0} terminées`}
          color="bg-green-50 border-green-200"
        />
        <StatCard 
          title="Tâches terminées" 
          value={stats?.taches.terminees.toString() || '0'} 
          icon={<Clock className="text-purple-500" />} 
          trend={`${stats?.taches.total || 0} au total`}
          color="bg-purple-50 border-purple-200"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <RecentRequests />
          <AssignedTasks />
        </div>
        <div className="space-y-6">
          <RecentCollaboration />
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
