
import React from 'react';
import { Link } from 'react-router-dom';
import { 
  CheckCircle, 
  BarChart3, 
  ClipboardCheck, 
  Clock, 
  Users, 
  Bell, 
  ChevronRight,
  Play
} from 'lucide-react';
import Layout from '@/components/Layout';

const Index = () => {
  return (
    <Layout>
      {/* Hero Section */}
      <section className="hero-gradient py-24 sm:py-32">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="max-w-2xl mx-auto lg:mx-0 animate-slide-up" style={{ animationDelay: '0.1s' }}>
              <div className="inline-flex items-center px-3 py-1 rounded-full bg-primary/10 text-primary mb-6">
                <span className="text-sm font-medium">Gestion administrative intelligente</span>
              </div>
              <h1 className="heading-xl mb-6 text-gray-900">
                Optimisez vos tâches avec l'automatisation intelligente
              </h1>
              <p className="paragraph-lg mb-8">
                Simplifiez la gestion des demandes, l'assignation des tâches et la collaboration interne avec une solution centralisée et intuitive.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link to="/login" className="button-primary flex items-center justify-center">
                  Accéder à la plateforme
                  <ChevronRight size={18} className="ml-1" />
                </Link>
                <button className="button-secondary flex items-center justify-center">
                  <Play size={18} className="mr-2" />
                  Voir une démo
                </button>
              </div>
            </div>
            
            <div className="relative mx-auto lg:mx-0 w-full max-w-lg animate-scale-in" style={{ animationDelay: '0.3s' }}>
              <div className="aspect-video overflow-hidden rounded-2xl shadow-2xl border border-white/30 glass-panel">
                <div className="w-full h-full bg-white/10 flex flex-col">
                  <div className="p-4 border-b border-gray-100 flex justify-between items-center">
                    <div className="flex space-x-2">
                      <div className="w-3 h-3 rounded-full bg-red-400"></div>
                      <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                      <div className="w-3 h-3 rounded-full bg-green-400"></div>
                    </div>
                    <div className="h-2 w-32 rounded-full bg-gray-100"></div>
                    <div className="h-2 w-6 rounded-full bg-gray-100"></div>
                  </div>
                  <div className="flex-1 grid grid-cols-4">
                    <div className="col-span-1 border-r border-gray-100 p-3">
                      <div className="mb-4">
                        <div className="h-2 w-14 rounded-full bg-blue-100 mb-2"></div>
                        <div className="h-2 w-20 rounded-full bg-gray-100"></div>
                      </div>
                      {[1, 2, 3, 4, 5].map((item) => (
                        <div key={item} className="mb-3 p-2 rounded bg-gray-50 flex items-center">
                          <div className="w-2 h-2 rounded-full bg-blue-400 mr-2"></div>
                          <div className="h-2 w-16 rounded-full bg-gray-200"></div>
                        </div>
                      ))}
                    </div>
                    <div className="col-span-3 p-4">
                      <div className="flex justify-between mb-6">
                        <div className="h-4 w-32 rounded-full bg-blue-100"></div>
                        <div className="flex space-x-2">
                          <div className="h-6 w-6 rounded-full bg-gray-100"></div>
                          <div className="h-6 w-6 rounded-full bg-gray-100"></div>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        {[1, 2, 3, 4].map((item) => (
                          <div key={item} className="p-3 rounded-lg bg-gray-50 border border-gray-100">
                            <div className="flex justify-between mb-2">
                              <div className="h-2 w-12 rounded-full bg-gray-200"></div>
                              <div className="h-2 w-6 rounded-full bg-blue-200"></div>
                            </div>
                            <div className="h-2 w-full rounded-full bg-gray-200 mb-2"></div>
                            <div className="h-2 w-3/4 rounded-full bg-gray-200 mb-4"></div>
                            <div className="flex justify-between items-center">
                              <div className="h-4 w-4 rounded-full bg-gray-300"></div>
                              <div className="h-2 w-12 rounded-full bg-gray-200"></div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute -bottom-4 -right-4 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl"></div>
              <div className="absolute -top-4 -left-4 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl"></div>
            </div>
          </div>
        </div>
      </section>
      
      {/* Features Section */}
      <section id="features" className="py-24 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <div className="inline-flex items-center px-3 py-1 rounded-full bg-primary/10 text-primary mb-6">
              <span className="text-sm font-medium">Fonctionnalités principales</span>
            </div>
            <h2 className="heading-lg mb-6">Une plateforme complète pour la gestion administrative</h2>
            <p className="paragraph-md">
              Notre solution offre un ensemble d'outils performants pour optimiser vos processus administratifs et augmenter l'efficacité de vos équipes.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div 
                key={index} 
                className="feature-card"
              >
                <div className="w-12 h-12 flex items-center justify-center rounded-full bg-primary/10 text-primary mb-6">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      
      {/* Testimonials Section */}
      <section id="testimonials" className="py-24 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <div className="inline-flex items-center px-3 py-1 rounded-full bg-primary/10 text-primary mb-6">
              <span className="text-sm font-medium">Témoignages</span>
            </div>
            <h2 className="heading-lg mb-6">Ce que disent nos utilisateurs</h2>
            <p className="paragraph-md">
              Découvrez comment notre plateforme a transformé les processus administratifs pour nos clients.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {testimonials.map((testimonial, index) => (
              <div 
                key={index} 
                className="glass-panel rounded-2xl p-8 card-hover"
              >
                <div className="flex items-center mb-6">
                  <div className="w-12 h-12 rounded-full bg-gray-200 mr-4"></div>
                  <div>
                    <h4 className="font-semibold">{testimonial.name}</h4>
                    <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                  </div>
                </div>
                <p className="text-muted-foreground italic">"{testimonial.quote}"</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      
      {/* CTA Section */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="heading-lg mb-6">Prêt à optimiser vos processus administratifs?</h2>
            <p className="paragraph-md mb-10 max-w-2xl mx-auto">
              Commencez dès aujourd'hui à utiliser notre plateforme et constatez les améliorations dans la gestion de vos tâches administratives.
            </p>
            <Link to="/login" className="button-primary inline-flex items-center">
              Commencer maintenant
              <ChevronRight size={18} className="ml-1" />
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
};

// Data
const features = [
  {
    title: "Suivi des demandes en temps réel",
    description: "Suivez l'état de chaque demande administrative avec des mises à jour instantanées et des notifications personnalisées.",
    icon: <Bell size={24} />
  },
  {
    title: "Assignation intelligente des tâches",
    description: "Notre système répartit automatiquement les tâches en fonction des compétences et de la charge de travail de chaque membre de l'équipe.",
    icon: <ClipboardCheck size={24} />
  },
  {
    title: "Collaboration efficace",
    description: "Facilitez la communication et le partage d'informations entre les départements pour une meilleure coordination.",
    icon: <Users size={24} />
  },
  {
    title: "Automatisation des processus",
    description: "Réduisez les tâches manuelles grâce à l'automatisation des workflows et des rappels programmés.",
    icon: <CheckCircle size={24} />
  },
  {
    title: "Tableaux de bord analytiques",
    description: "Visualisez les performances et identifiez les domaines d'amélioration grâce à des rapports détaillés et des indicateurs clés.",
    icon: <BarChart3 size={24} />
  },
  {
    title: "Gestion optimisée du temps",
    description: "Planifiez et organisez efficacement les tâches pour respecter les délais et maximiser la productivité de votre équipe.",
    icon: <Clock size={24} />
  }
];

const testimonials = [
  {
    name: "Dr. Mbarga Jean",
    role: "Directeur Administratif",
    quote: "Grâce à cette plateforme, nous avons réduit de 60% le temps de traitement des demandes administratives. Notre équipe est plus efficace et nos usagers sont satisfaits des délais de réponse."
  },
  {
    name: "Mme Ngo Marie",
    role: "Responsable RH",
    quote: "L'automatisation des tâches répétitives nous a permis de nous concentrer sur des activités à plus forte valeur ajoutée. La collaboration entre départements n'a jamais été aussi fluide."
  },
  {
    name: "M. Atangana Paul",
    role: "Chef de Service",
    quote: "Le suivi en temps réel des dossiers et les tableaux de bord analytiques m'offrent une visibilité parfaite sur l'activité de mon équipe. La prise de décision est désormais facilitée."
  },
  {
    name: "Mme Ekambi Sophie",
    role: "Assistante Administrative",
    quote: "L'interface intuitive m'a permis de m'adapter rapidement. Je gère maintenant plus de dossiers qu'avant, avec moins de stress et d'erreurs."
  }
];

export default Index;
