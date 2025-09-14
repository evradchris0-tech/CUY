
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, MessageSquare, Calendar, User } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SharedItem {
  id: string;
  title: string;
  type: 'document' | 'discussion' | 'meeting';
  author: string;
  date: string;
}

const itemConfig = {
  document: { icon: <FileText size={16} className="text-blue-500" /> },
  discussion: { icon: <MessageSquare size={16} className="text-purple-500" /> },
  meeting: { icon: <Calendar size={16} className="text-green-500" /> },
};

// Données fictives pour la démo
const recentItems: SharedItem[] = [
  {
    id: 'DOC-001',
    title: 'Plan d\'urbanisme 2023',
    type: 'document',
    author: 'Marie Kouam',
    date: 'Il y a 2 heures',
  },
  {
    id: 'DISC-002',
    title: 'Discussion: Projet Voirie Est',
    type: 'discussion',
    author: 'Paul Biya',
    date: 'Il y a 5 heures',
  },
  {
    id: 'MEET-003',
    title: 'Réunion: Planification Q2',
    type: 'meeting',
    author: 'Système',
    date: 'Demain, 10:00',
  },
  {
    id: 'DOC-004',
    title: 'Rapport trimestriel Q1 2023',
    type: 'document',
    author: 'Thomas Mbola',
    date: 'Hier',
  },
  {
    id: 'DISC-005',
    title: 'Projet d\'assainissement',
    type: 'discussion',
    author: 'Sophie Ndongo',
    date: 'Il y a 2 jours',
  },
];

const RecentCollaboration = () => {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-medium">Collaboration récente</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {recentItems.map((item) => (
            <div key={item.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors">
              <div className="p-2 rounded-full bg-gray-100">
                {itemConfig[item.type].icon}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-medium truncate">{item.title}</h4>
                <div className="flex items-center gap-1 mt-1">
                  <User size={12} className="text-gray-400" />
                  <p className="text-xs text-muted-foreground truncate">{item.author}</p>
                </div>
                <p className="text-xs text-muted-foreground mt-1">{item.date}</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default RecentCollaboration;
