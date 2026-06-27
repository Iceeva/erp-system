import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { BiSomething } from "react-icons/bi";
import { BiBuildingHouse, BiShield, BiTrendingUp, BiGroup, BiFile, BiChat } from "react-icons/bi";

export default function Home() {
  const navigate = useNavigate();
  const [showContent, setShowContent] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const audioRef = useRef(null);
  
  // Slides du carrousel
  const slides = [
    {
      icon: <BiBuildingHouse className="text-6xl" />,
      title: "Gestion Administrative Complète",
      description: "Centralisez toutes vos opérations en un seul endroit"
    },
    {
      icon: <BiTrendingUp className="text-6xl" />,
      title: "Analyses & Reporting",
      description: "Prenez des décisions éclairées avec des rapports détaillés"
    },
    {
      icon: <BiGroup className="text-6xl" />,
      title: "Ressources Humaines",
      description: "Gérez vos équipes efficacement"
    },
    {
      icon: <BiFile className="text-6xl" />,
      title: "Documents & Factures",
      description: "Simplifiez votre gestion documentaire"
    }
  ];
  
  useEffect(() => {
    // Animation d'entrée
    const timer = setTimeout(() => setShowContent(true), 500);
    
    // Rotation des slides
    const slideInterval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 3000);
    
    // Effet sonore au chargement
    if (audioRef.current) {
      audioRef.current.volume = 0.9;
      audioRef.current.play().catch(() => {});
    }
    
    return () => {
      clearTimeout(timer);
      clearInterval(slideInterval);
    };
  }, []);
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 text-white overflow-hidden">
      {/* Effet sonore */}
      <audio ref={audioRef} src="/sounds/startup.mp3" preload="auto" />
      
      {/* Particules animées en arrière-plan */}
      <div className="fixed inset-0 pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-white/10 animate-pulse"
            style={{
              width: Math.random() * 10 + 5 + "px",
              height: Math.random() * 10 + 5 + "px",
              left: Math.random() * 100 + "%",
              top: Math.random() * 100 + "%",
              animationDelay: Math.random() * 3 + "s",
              animationDuration: Math.random() * 3 + 2 + "s"
            }}
          />
        ))}
      </div>
      
      {/* Header */}
      <header className={`relative z-10 transition-all duration-1000 ${showContent ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-10'}`}>
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center transform rotate-12">
              <BiShield className="text-2xl text-white" />
            </div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
              ERP<span className="text-white">Pro</span>
            </h1>
          </div>
          
          <button
            onClick={() => navigate("/login")}
            className="px-8 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-xl font-semibold hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-blue-500/50"
          >
            <i className="bi bi-box-arrow-in-right mr-2"></i>
            Connexion
          </button>
        </div>
      </header>
      
      {/* Contenu principal */}
      <main className="relative z-10 container mx-auto px-6 mt-20">
        <div className={`transition-all duration-1000 delay-300 ${showContent ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
          
          {/* Hero section */}
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-6 py-2 mb-8 border border-white/20">
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
              <span className="text-sm">Système opérationnel</span>
            </div>
            
            <h2 className="text-6xl font-bold mb-6 leading-tight">
              Votre{" "}
              <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                Enterprise
              </span>
              <br />
              à portée de main
            </h2>
            
            <p className="text-xl text-gray-300 mb-12 max-w-2xl mx-auto">
              Une solution complète pour gérer votre entreprise : RH, comptabilité, 
              documents, stock et bien plus encore.
            </p>
            
            <div className="flex gap-4 justify-center">
              <button
                onClick={() => navigate("/login")}
                className="px-10 py-4 bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl font-semibold text-lg hover:scale-105 transition-all duration-300 shadow-xl hover:shadow-blue-500/30"
              >
                Commencer maintenant
                <i className="bi bi-arrow-right ml-2"></i>
              </button>
              <button className="px-10 py-4 bg-white/10 backdrop-blur-sm rounded-xl font-semibold text-lg hover:bg-white/20 transition-all duration-300 border border-white/20">
                <i className="bi bi-play-circle mr-2"></i>
                Voir la démo
              </button>
            </div>
          </div>
          
          {/* Carrousel de fonctionnalités */}
          <div className="max-w-4xl mx-auto mb-20">
            <div className="bg-white/5 backdrop-blur-md rounded-3xl p-12 border border-white/10 shadow-2xl">
              <div className="relative overflow-hidden" style={{ minHeight: "300px" }}>
                {slides.map((slide, index) => (
                  <div
                    key={index}
                    className={`absolute inset-0 flex flex-col items-center justify-center text-center transition-all duration-700 ${
                      index === currentSlide
                        ? "opacity-100 translate-x-0"
                        : index < currentSlide
                        ? "opacity-0 -translate-x-full"
                        : "opacity-0 translate-x-full"
                    }`}
                  >
                    <div className="text-blue-400 mb-6 animate-pulse-slow">
                      {slide.icon}
                    </div>
                    <h3 className="text-3xl font-bold mb-4">{slide.title}</h3>
                    <p className="text-xl text-gray-300">{slide.description}</p>
                  </div>
                ))}
              </div>
              
              {/* Indicateurs de slide */}
              <div className="flex justify-center gap-2 mt-8">
                {slides.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentSlide(index)}
                    className={`w-3 h-3 rounded-full transition-all duration-300 ${
                      index === currentSlide
                        ? "bg-blue-500 w-8"
                        : "bg-gray-600 hover:bg-gray-500"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
          
          {/* Statistiques */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 max-w-5xl mx-auto mb-20">
            {[
              { label: "Utilisateurs actifs", value: "250+", icon: "bi-people" },
              { label: "Documents traités", value: "10k+", icon: "bi-file-earmark" },
              { label: "Factures générées", value: "5k+", icon: "bi-receipt" },
              { label: "Taux de satisfaction", value: "98%", icon: "bi-star" },
            ].map((stat, i) => (
              <div
                key={i}
                className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10 hover:bg-white/10 transition-all duration-300 hover:scale-105"
              >
                <i className={`bi ${stat.icon} text-3xl text-blue-400 mb-3 block`}></i>
                <div className="text-3xl font-bold mb-1">{stat.value}</div>
                <div className="text-gray-400">{stat.label}</div>
              </div>
            ))}
          </div>
          
          {/* Modules */}
          <div className="max-w-6xl mx-auto mb-20">
            <h3 className="text-3xl font-bold text-center mb-12">
              Modules <span className="text-blue-400">disponibles</span>
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { title: "RH & Employés", icon: "bi-people-fill", color: "from-purple-500 to-pink-500" },
                { title: "Facturation", icon: "bi-cash-stack", color: "from-green-500 to-emerald-500" },
                { title: "Documents", icon: "bi-folder-fill", color: "from-orange-500 to-red-500" },
                { title: "Stock & Inventaire", icon: "bi-box-seam-fill", color: "from-blue-500 to-cyan-500" },
                { title: "Messagerie", icon: "bi-chat-dots-fill", color: "from-indigo-500 to-purple-500" },
                { title: "Analytics", icon: "bi-graph-up", color: "from-yellow-500 to-orange-500" },
              ].map((module, i) => (
                <div
                  key={i}
                  className="group relative bg-white/5 backdrop-blur-sm rounded-2xl p-8 border border-white/10 hover:border-blue-500/50 transition-all duration-300 hover:scale-105 cursor-pointer"
                >
                  <div className={`w-16 h-16 bg-gradient-to-br ${module.color} rounded-xl flex items-center justify-center mb-4`}>
                    <i className={`bi ${module.icon} text-2xl text-white`}></i>
                  </div>
                  <h4 className="text-xl font-semibold mb-2">{module.title}</h4>
                  <p className="text-gray-400">
                    Gérez efficacement votre {module.title.toLowerCase()}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
      
      {/* Footer */}
      <footer className="relative z-10 border-t border-white/10 py-8">
        <div className="container mx-auto px-6 text-center text-gray-400">
          <p>&copy; {new Date().getFullYear()} ERP Pro. Tous droits réservés.</p>
        </div>
      </footer>
    </div>
  );
}