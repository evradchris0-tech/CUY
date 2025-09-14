
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '@/components/Layout';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { authService } from '@/services/auth.service';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Validation des champs
      if (!email || !password) {
        toast({
          variant: "destructive",
          title: "Erreur",
          description: "Veuillez remplir tous les champs.",
        });
        setIsLoading(false);
        return;
      }

      // Tentative de connexion
      await authService.login({ email, password });
      
      // Récupération du profil utilisateur
      const userProfile = await authService.getProfile();
      const userRole = authService.getUserRole();

      toast({
        title: "Connexion réussie",
        description: `Bienvenue ${userProfile.name}`,
      });

      // Redirection basée sur le rôle hiérarchique
      if (userRole === 'superadmin') {
        navigate('/admin/dashboard'); // SuperAdmin accède au panel admin complet
      } else if (userRole === 'directeur') {
        navigate('/admin/dashboard'); // Directeur accède au panel admin de sa direction
      } else if (userRole === 'sous_directeur') {
        navigate('/admin/dashboard'); // Sous-directeur accède au panel admin de sa sous-direction
      } else if (userRole === 'chef_service') {
        navigate('/admin/dashboard'); // Chef de service accède au panel admin de son service
      } else {
        navigate('/dashboard'); // Cadres accèdent au dashboard utilisateur
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erreur de connexion",
        description: "Identifiants incorrects ou problème de connexion.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Layout showBackButton={true}>
      <div className="container mx-auto px-4 flex flex-col items-center justify-center min-h-screen py-10">
        <Card className="w-full max-w-md">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl font-bold text-center">Connexion</CardTitle>
            <CardDescription className="text-center">
              Entrez vos identifiants pour accéder à votre espace
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input 
                  id="email" 
                  type="email" 
                  placeholder="votre.email@example.com" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Mot de passe</Label>
                  <a href="#" className="text-xs text-primary hover:underline">
                    Mot de passe oublié?
                  </a>
                </div>
                <div className="relative">
                  <Input 
                    id="password" 
                    type={showPassword ? "text" : "password"} 
                    placeholder="••••••••" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-0 top-0 h-full px-3"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </Button>
                </div>
              </div>
              <Button type="submit" className="w-full gap-2" disabled={isLoading}>
                {isLoading ? (
                  <>Connexion en cours...</>
                ) : (
                  <>
                    <LogIn size={16} />
                    Se connecter
                  </>
                )}
              </Button>
            </form>
          </CardContent>
          <CardFooter className="flex flex-col space-y-2">
            <div className="text-sm text-center text-muted-foreground">
              Si vous rencontrez des difficultés pour vous connecter, veuillez contacter le support technique.
            </div>
          </CardFooter>
        </Card>
        
        <div className="mt-8 text-center">
          <p className="text-sm text-muted-foreground">
            Pour démontration:
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            Utilisateur normal: <span className="font-medium">user@cuy.com</span>
          </p>
          <p className="text-sm text-muted-foreground">
            Administrateur: <span className="font-medium">admin@cuy.com</span>
          </p>
        </div>
      </div>
    </Layout>
  );
};

export default Login;
