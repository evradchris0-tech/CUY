
import React, { useState, useEffect } from 'react';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Plus, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { demandeService, Demande } from '@/services/demande.service';
import { useToast } from '@/hooks/use-toast';

const statusConfig = {
  pending: { label: 'En attente', color: 'bg-amber-100 text-amber-700 hover:bg-amber-100' },
  inProgress: { label: 'En cours', color: 'bg-blue-100 text-blue-700 hover:bg-blue-100' },
  approved: { label: 'Acceptée', color: 'bg-green-100 text-green-700 hover:bg-green-100' },
  rejected: { label: 'Refusée', color: 'bg-red-100 text-red-700 hover:bg-red-100' },
};

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('fr-FR');
};

const RecentRequests = () => {
  const [requests, setRequests] = useState<Demande[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const fetchRecentRequests = async () => {
      try {
        setLoading(true);
        const data = await demandeService.getAllDemandes();
        // Prendre seulement les 4 plus récentes
        const recentData = data.slice(0, 4);
        setRequests(recentData);
      } catch (error) {
        console.error('Erreur lors du chargement des demandes récentes:', error);
        toast({
          title: "Erreur",
          description: "Impossible de charger les demandes récentes",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchRecentRequests();
  }, [toast]);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-lg font-medium">Demandes récentes</CardTitle>
        <Button size="sm" className="gap-1">
          <Plus size={16} />
          <span>Nouvelle demande</span>
        </Button>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin" />
            <span className="ml-2">Chargement...</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[100px]">ID</TableHead>
                  <TableHead>Objet</TableHead>
                  <TableHead className="w-[120px]">Statut</TableHead>
                  <TableHead className="w-[120px]">Date soumission</TableHead>
                  <TableHead className="w-[120px]">Dernière MàJ</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {requests.length > 0 ? (
                  requests.map((request) => (
                    <TableRow key={request.id} className="hover:bg-muted/50">
                      <TableCell className="font-medium">{request.id}</TableCell>
                      <TableCell>{request.subject}</TableCell>
                      <TableCell>
                        <Badge 
                          variant="outline" 
                          className={cn(
                            "font-normal", 
                            statusConfig[request.status === 'En attente' ? 'pending' : 
                                       request.status === 'En cours' ? 'inProgress' : 
                                       request.status === 'Validée' ? 'approved' : 'rejected']?.color || 'bg-gray-100 text-gray-700'
                          )}
                        >
                          {request.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{formatDate(request.submission_date)}</TableCell>
                      <TableCell>{formatDate(request.last_update)}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-4 text-muted-foreground">
                      Aucune demande récente
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default RecentRequests;
