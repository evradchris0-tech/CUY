
import React from 'react';
import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';
import Layout from '@/components/Layout';

const NotFound = () => {
  return (
    <Layout>
      <div className="min-h-[calc(100vh-16rem)] flex flex-col items-center justify-center p-4 animate-fade-in">
        <div className="text-9xl font-bold text-primary/20">404</div>
        <h1 className="text-3xl font-bold mt-4 mb-2">Page non trouvée</h1>
        <p className="text-muted-foreground text-center max-w-md mb-8">
          La page que vous recherchez n'existe pas ou a été déplacée.
        </p>
        <Link
          to="/"
          className="button-primary inline-flex items-center"
        >
          <Home size={18} className="mr-2" />
          Retour à l'accueil
        </Link>
      </div>
    </Layout>
  );
};

export default NotFound;
