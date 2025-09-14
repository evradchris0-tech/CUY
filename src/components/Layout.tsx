
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, Menu, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

interface LayoutProps {
  children: React.ReactNode;
  showBackButton?: boolean;
  showHeader?: boolean;
}

const Layout = ({ children, showBackButton = false, showHeader = true }: LayoutProps) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const isHomePage = location.pathname === '/';

  useEffect(() => {
    const handleScroll = () => {
      const isScrolled = window.scrollY > 10;
      if (isScrolled !== scrolled) {
        setScrolled(isScrolled);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [scrolled]);

  return (
    <div className="min-h-screen flex flex-col">
      {showHeader && (
        <header 
          className={cn(
            "w-full fixed top-0 left-0 right-0 z-50 transition-all duration-300",
            scrolled ? "py-3 bg-white/80 backdrop-blur-md shadow-sm" : "py-5 bg-transparent"
          )}
        >
          <div className="container mx-auto px-4 flex items-center justify-between">
            <div className="flex items-center">
              {showBackButton && (
                <Link 
                  to="/" 
                  className="mr-4 text-foreground/70 hover:text-foreground transition-colors"
                  aria-label="Retour à l'accueil"
                >
                  <ArrowLeft size={20} />
                </Link>
              )}
              <Link to="/" className="flex items-center">
                <img src="/logo-cuy.png" alt="Communauté Urbaine de Yaoundé" className="h-12 w-auto" />
              </Link>
            </div>
          </div>
          

        </header>
      )}
      
      <main className={cn("flex-1", showHeader && "pt-20")}>
        {children}
      </main>
      
      <footer className="bg-gray-50 border-t border-gray-100 py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <Link to="/" className="flex items-center">
                <img src="/logo-cuy.png" alt="Communauté Urbaine de Yaoundé" className="h-12 w-auto mr-2" />
              </Link>
              <p className="mt-4 text-muted-foreground max-w-md">
                Optimisez la gestion des tâches administratives avec une solution centralisée et intuitive.
              </p>
            </div>
            
            <div>
              <h3 className="font-semibold text-lg mb-4">Liens rapides</h3>
              <ul className="space-y-2">
                <li><Link to="/" className="text-muted-foreground hover:text-primary transition-colors">Accueil</Link></li>
                <li><Link to="/#features" className="text-muted-foreground hover:text-primary transition-colors">Fonctionnalités</Link></li>
                <li><Link to="/#testimonials" className="text-muted-foreground hover:text-primary transition-colors">Témoignages</Link></li>
                <li><Link to="/login" className="text-muted-foreground hover:text-primary transition-colors">Connexion</Link></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold text-lg mb-4">Contact</h3>
              <address className="not-italic">
                <p className="text-muted-foreground">Communauté Urbaine de Yaoundé (CUY)</p>
                <p className="text-muted-foreground">Avenue de l'Indépendance</p>
                <p className="text-muted-foreground">BP 5375, Yaoundé, Cameroun</p>
                <p className="text-muted-foreground mt-2">contact@cuy-taskmaster.cm</p>
              </address>
            </div>
          </div>
          
          <div className="mt-12 pt-6 border-t border-gray-200 flex flex-col md:flex-row justify-between items-center">
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} CUY. Tous droits réservés.
            </p>
            <div className="mt-4 md:mt-0 flex space-x-4">
              <Link to="/" className="text-sm text-muted-foreground hover:text-primary transition-colors">Mentions légales</Link>
              <Link to="/" className="text-sm text-muted-foreground hover:text-primary transition-colors">Confidentialité</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
