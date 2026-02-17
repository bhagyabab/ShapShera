import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CloudCog, Zap, Eye, TrendingUp, ArrowRight, Shield, Users, Brain, BarChart3, Activity, Menu, X, Home, Info, Mail, Cpu, HardDrive, Network, Award, Target, GitBranch } from 'lucide-react';
import AOS from 'aos';
import 'aos/dist/aos.css';

const Landing = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  useEffect(() => {
    AOS.init({ duration: 1000, once: true });

    const handleScroll = () => {
      setScrolled(window.scrollY > 50);

      const sections = ['home', 'features', 'about', 'how-it-works'];
      const scrollPosition = window.scrollY + 100;

      for (const section of sections) {
        const element = document.getElementById(section);
        if (element) {
          const { offsetTop, offsetHeight } = element;
          if (scrollPosition >= offsetTop && scrollPosition < offsetTop + offsetHeight) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-black text-white overflow-hidden">
      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-950/50 via-black to-blue-950/50"></div>
        <div className="absolute top-0 left-0 w-full h-full">
          <div className="absolute top-20 left-20 w-96 h-96 bg-emerald-500/20 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute top-40 right-20 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
          <div className="absolute bottom-20 left-1/3 w-96 h-96 bg-teal-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
        </div>
        <div className="absolute inset-0 bg-[linear-gradient(rgba(16,185,129,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(16,185,129,0.03)_1px,transparent_1px)] bg-[size:50px_50px]"></div>
      </div>

      {/* Sticky Navigation Bar */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled
        ? 'bg-black/95 backdrop-blur-xl border-b border-emerald-500/30 shadow-lg shadow-emerald-500/10'
        : 'bg-transparent border-b border-emerald-500/10'
        }`}>
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="relative">
                <CloudCog className={`w-10 h-10 transition-all duration-300 ${scrolled ? 'text-emerald-400 scale-90' : 'text-emerald-400'}`} />
                <div className="absolute inset-0 blur-xl bg-emerald-500/50"></div>
              </div>
              <div>
                <h1 className={`font-black tracking-tight transition-all duration-300 ${scrolled ? 'text-xl' : 'text-2xl'}`}>
                  <span className="bg-gradient-to-r from-emerald-400 via-teal-400 to-blue-400 bg-clip-text text-transparent">
                    SHERA
                  </span>
                </h1>
                <p className={`text-slate-400 font-mono transition-all duration-300 ${scrolled ? 'text-[10px]' : 'text-xs'}`}>
                  AI Cloud Optimization
                </p>
              </div>
            </div>

            <div className="hidden md:flex items-center space-x-8">
              <a href="#home" className={`transition-all duration-300 flex items-center space-x-2 ${activeSection === 'home' ? 'text-emerald-400 font-bold scale-110' : 'text-slate-300 hover:text-emerald-400'}`}>
                <Home className="w-4 h-4" />
                <span>Home</span>
              </a>
              <a href="#features" className={`transition-all duration-300 relative ${activeSection === 'features' ? 'text-emerald-400 font-bold scale-110' : 'text-slate-300 hover:text-emerald-400'}`}>
                Features
              </a>
              <a href="#about" className={`transition-all duration-300 flex items-center space-x-2 relative ${activeSection === 'about' ? 'text-emerald-400 font-bold scale-110' : 'text-slate-300 hover:text-emerald-400'}`}>
                <Info className="w-4 h-4" />
                <span>About</span>
              </a>
              <a href="#how-it-works" className={`transition-all duration-300 relative ${activeSection === 'how-it-works' ? 'text-emerald-400 font-bold scale-110' : 'text-slate-300 hover:text-emerald-400'}`}>
                How It Works
              </a>
              <Link to="/login" className={`transition-all duration-300 bg-gradient-to-r from-emerald-500 to-blue-500 rounded-lg font-semibold hover:shadow-xl hover:shadow-emerald-500/50 hover:scale-105 ${scrolled ? 'px-5 py-2' : 'px-6 py-2.5'}`}>
                Login
              </Link>
            </div>

            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="md:hidden text-emerald-400">
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>

          {mobileMenuOpen && (
            <div className="md:hidden mt-4 pb-4 space-y-4 border-t border-emerald-500/20 pt-4">
              <a href="#home" className={`block transition-colors ${activeSection === 'home' ? 'text-emerald-400 font-bold' : 'text-slate-300'}`} onClick={() => setMobileMenuOpen(false)}>Home</a>
              <a href="#features" className={`block transition-colors ${activeSection === 'features' ? 'text-emerald-400 font-bold' : 'text-slate-300'}`} onClick={() => setMobileMenuOpen(false)}>Features</a>
              <a href="#about" className={`block transition-colors ${activeSection === 'about' ? 'text-emerald-400 font-bold' : 'text-slate-300'}`} onClick={() => setMobileMenuOpen(false)}>About</a>
              <a href="#how-it-works" className={`block transition-colors ${activeSection === 'how-it-works' ? 'text-emerald-400 font-bold' : 'text-slate-300'}`} onClick={() => setMobileMenuOpen(false)}>How It Works</a>
              <Link to="/login" className="block px-6 py-3 bg-gradient-to-r from-emerald-500 to-blue-500 rounded-lg font-semibold text-center" onClick={() => setMobileMenuOpen(false)}>Login</Link>
            </div>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section id="home" className="relative z-10 max-w-7xl mx-auto px-6 pt-32 pb-32">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div data-aos="fade-right">
            <div className="inline-flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-emerald-500/20 to-blue-500/20 border border-emerald-500/30 rounded-full text-sm mb-6 backdrop-blur-sm">
              <Brain className="w-4 h-4 text-emerald-400" />
              <span className="text-emerald-400 font-semibold">SHAP-Enhanced ML Resource Allocation</span>
            </div>

            <h1 className="text-6xl md:text-7xl font-black mb-6 leading-tight">
              <span className="text-white">Intelligent</span><br />
              <span className="bg-gradient-to-r from-emerald-400 via-teal-400 to-blue-400 bg-clip-text text-transparent">Cloud Energy</span><br />
              <span className="text-white">Optimization</span>
            </h1>

            <p className="text-xl text-slate-300 mb-8 leading-relaxed">
              Powered by <span className="text-emerald-400 font-bold">Random Forest ML</span> and{' '}
              <span className="text-blue-400 font-bold">SHAP explainability</span>, SHERA optimizes
              VM scheduling to reduce energy consumption by{' '}
              <span className="text-emerald-400 font-bold">32.5%</span> with complete transparency.
            </p>

            <div className="flex flex-wrap gap-4 mb-12">
              <Link to="/login" className="group px-8 py-4 bg-gradient-to-r from-emerald-500 to-blue-500 rounded-lg font-bold text-lg hover:shadow-2xl hover:shadow-emerald-500/50 transition-all hover:scale-105 flex items-center space-x-2">
                <span>Get Started</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-6">
              <div className="relative group">
                <div className="absolute inset-0 bg-emerald-500 rounded-xl blur-xl opacity-50 group-hover:opacity-100 transition-opacity"></div>
                <div className="relative bg-slate-900/80 backdrop-blur-sm border border-emerald-500/30 rounded-xl p-4 text-center">
                  <div className="text-3xl font-black text-emerald-400">96.8%</div>
                  <div className="text-xs text-slate-400 font-mono mt-1">ML Accuracy</div>
                </div>
              </div>
              <div className="relative group">
                <div className="absolute inset-0 bg-teal-500 rounded-xl blur-xl opacity-50 group-hover:opacity-100 transition-opacity"></div>
                <div className="relative bg-slate-900/80 backdrop-blur-sm border border-teal-500/30 rounded-xl p-4 text-center">
                  <div className="text-3xl font-black text-teal-400">32.5%</div>
                  <div className="text-xs text-slate-400 font-mono mt-1">Energy Saved</div>
                </div>
              </div>
              <div className="relative group">
                <div className="absolute inset-0 bg-blue-500 rounded-xl blur-xl opacity-50 group-hover:opacity-100 transition-opacity"></div>
                <div className="relative bg-slate-900/80 backdrop-blur-sm border border-blue-500/30 rounded-xl p-4 text-center">
                  <div className="text-3xl font-black text-blue-400">0.15s</div>
                  <div className="text-xs text-slate-400 font-mono mt-1">SHAP Speed</div>
                </div>
              </div>
            </div>
          </div>

          <div data-aos="fade-left" className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-blue-500 rounded-3xl blur-3xl opacity-30 animate-pulse"></div>
            <div className="relative">
              <div className="relative rounded-3xl overflow-hidden border-2 border-emerald-500/30 shadow-2xl shadow-emerald-500/50">
                <img src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=600&fit=crop&q=80" alt="AI Analytics Dashboard" className="w-full h-auto" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>

                <div className="absolute top-6 left-6 px-4 py-2 bg-emerald-600/90 backdrop-blur-md rounded-xl border border-emerald-400/50 shadow-lg">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    <span className="text-sm font-bold text-white">AI Model Active</span>
                  </div>
                </div>

                <div className="absolute top-6 right-6 px-4 py-3 bg-gradient-to-r from-emerald-500 to-blue-500 backdrop-blur-md rounded-xl border border-emerald-400/50 shadow-lg">
                  <div className="text-2xl font-black text-white">96.8%</div>
                  <div className="text-xs text-emerald-200">Accuracy</div>
                </div>
              </div>

              <div className="absolute -bottom-6 -left-6 w-64 bg-slate-900/90 backdrop-blur-xl border border-emerald-500/30 rounded-2xl p-4 shadow-2xl" data-aos="fade-up" data-aos-delay="200">
                <div className="flex items-center space-x-3 mb-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-emerald-500 to-blue-500 rounded-lg flex items-center justify-center">
                    <Brain className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-white">Random Forest</div>
                    <div className="text-xs text-slate-400">ML Model</div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">RMSE</span>
                    <span className="text-emerald-400 font-mono">0.16</span>
                  </div>
                  <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full w-[97%] bg-gradient-to-r from-emerald-500 to-blue-500 rounded-full"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Problem Section */}
      <section className="relative z-10 py-20 bg-gradient-to-b from-transparent via-emerald-950/10 to-transparent">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16" data-aos="fade-up">
            <h2 className="text-5xl font-black mb-4">
              The <span className="bg-gradient-to-r from-red-400 to-orange-400 bg-clip-text text-transparent">Problem</span>
            </h2>
            <p className="text-xl text-slate-400 max-w-3xl mx-auto">
              Excessive cloud resource use leads to massive energy waste and environmental impact
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: Zap, title: 'Energy Crisis', stat: '+45%', subtitle: 'Energy Waste', image: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?w=400&h=300&fit=crop&q=80' },
              { icon: TrendingUp, title: 'Cost Impact', stat: '$2.5B', subtitle: 'Industry Loss', image: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=400&h=300&fit=crop&q=80' },
              { icon: Activity, title: 'Carbon Footprint', stat: '2.3%', subtitle: 'Global CO₂', image: 'https://as1.ftcdn.net/v2/jpg/08/21/13/72/1000_F_821137252_SAqvV6zSRZUEsOZi09Ggngg0Y9qwv0g4.jpg' }
            ].map((problem, i) => (
              <div key={i} data-aos="fade-up" data-aos-delay={i * 100} className="group relative">
                <div className="absolute inset-0 bg-red-500 rounded-2xl blur-2xl opacity-20 group-hover:opacity-40 transition-opacity"></div>
                <div className="relative bg-slate-900/50 backdrop-blur-sm border border-red-500/20 rounded-2xl overflow-hidden hover:border-red-500/50 transition-all">
                  <img src={problem.image} alt={problem.title} className="w-full h-48 object-cover" />
                  <div className="p-6">
                    <div className="flex items-center space-x-3 mb-4">
                      <div className="w-12 h-12 bg-gradient-to-r from-red-500 to-orange-500 rounded-xl flex items-center justify-center">
                        <problem.icon className="w-6 h-6 text-white" />
                      </div>
                      <h3 className="text-xl font-bold">{problem.title}</h3>
                    </div>
                    <div className="text-4xl font-black bg-gradient-to-r from-red-400 to-orange-400 bg-clip-text text-transparent mb-2">{problem.stat}</div>
                    <p className="text-sm text-slate-400">{problem.subtitle}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 text-center">
            <p className="text-sm text-slate-500 italic">Source: Berl et al. (2010) & Google Cloud Efficiency Dataset</p>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="relative z-10 py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16" data-aos="fade-up">
            <h2 className="text-5xl font-black mb-4">
              Our <span className="bg-gradient-to-r from-emerald-400 to-blue-400 bg-clip-text text-transparent">AI Solution</span>
            </h2>
            <p className="text-xl text-slate-400 max-w-3xl mx-auto">
              SHAP-guided machine learning for transparent, efficient VM scheduling
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div data-aos="fade-right">
              <img src="https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=700&h=500&fit=crop&q=80" alt="ML Model Training" className="rounded-2xl border-2 border-emerald-500/30 shadow-2xl shadow-emerald-500/50" />
            </div>

            <div data-aos="fade-left" className="space-y-6">
              {[
                { icon: Brain, title: 'Random Forest ML', description: '96.8% accuracy in predicting optimal resource allocation using Google Cloud Dataset', stat: '96.8%' },
                { icon: Eye, title: 'SHAP Explainability', description: 'Transparent AI decisions revealing CPU & memory as key efficiency drivers', stat: '100%' },
                { icon: Zap, title: 'Real-Time Optimization', description: 'Dynamic VM placement with only 0.15s SHAP latency for instant adaptation', stat: '0.15s' }
              ].map((feature, i) => (
                <div key={i} className="group relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-blue-500 rounded-xl blur-xl opacity-20 group-hover:opacity-40 transition-opacity"></div>
                  <div className="relative bg-slate-900/50 backdrop-blur-sm border border-emerald-500/20 rounded-xl p-6 hover:border-emerald-500/50 transition-all">
                    <div className="flex items-start space-x-4">
                      <div className="w-14 h-14 bg-gradient-to-r from-emerald-500 to-blue-500 rounded-xl flex items-center justify-center flex-shrink-0">
                        <feature.icon className="w-7 h-7 text-white" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="text-xl font-bold">{feature.title}</h3>
                          <span className="text-lg font-black text-emerald-400">{feature.stat}</span>
                        </div>
                        <p className="text-slate-400">{feature.description}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Roles Section */}
      <section id="about" className="relative z-10 py-20 bg-gradient-to-b from-transparent via-blue-950/10 to-transparent">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16" data-aos="fade-up">
            <h2 className="text-5xl font-black mb-4">
              Role-Based <span className="bg-gradient-to-r from-emerald-400 to-blue-400 bg-clip-text text-transparent">Access</span>
            </h2>
            <p className="text-xl text-slate-400">Enterprise-grade security with three distinct user roles</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: Shield, title: 'Admin', access: 'Full Control', desc: 'System management & oversight' },
              { icon: CloudCog, title: 'Researcher', access: 'Operational', desc: 'ML predictions & VM scheduling' },
              { icon: Users, title: 'Student', access: 'Read-Only', desc: 'Monitoring & analytics' }
            ].map((role, i) => (
              <div key={i} data-aos="zoom-in" data-aos-delay={i * 100} className="group relative">
                <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-blue-500 rounded-2xl blur-2xl opacity-30 group-hover:opacity-60 transition-opacity"></div>
                <div className="relative bg-slate-900/50 backdrop-blur-sm border border-emerald-500/20 rounded-2xl p-8 text-center hover:border-emerald-500/50 transition-all">
                  <div className="w-20 h-20 bg-gradient-to-r from-emerald-500 to-blue-500 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                    <role.icon className="w-10 h-10 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold mb-2">{role.title}</h3>
                  <p className="text-slate-400 mb-4">{role.desc}</p>
                  <div className="inline-block px-4 py-2 bg-gradient-to-r from-emerald-500 to-blue-500 rounded-full text-sm font-bold">{role.access}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* NEW: How It Works Section */}
      <section id="how-it-works" className="relative z-10 py-32 bg-gradient-to-b from-transparent via-purple-950/10 to-transparent">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16" data-aos="fade-up">
            <h2 className="text-5xl font-black mb-4">
              How <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">SHERA</span> Works
            </h2>
            <p className="text-xl text-slate-400 max-w-3xl mx-auto">
              Step-by-step ML-powered VM optimization with complete transparency
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-12 mb-16">
            {/* Left: Process Steps */}
            {/*<div className="space-y-6" data-aos="fade-right">
              {[
                { step: '1', icon: Users, title: 'Stud Requests Resources', desc: 'Creates workload: 4 CPU cores, 8 GB RAM, 100 GB storage' },
                { step: '2', icon: Activity, title: 'System Calculates Usage', desc: 'Analyzes workload type (Web/DB/Compute) and predicts actual usage patterns' },
                { step: '3', icon: Brain, title: 'ML Predicts Power', desc: 'Random Forest model predicts energy consumption: 350W' },
                { step: '4', icon: Eye, title: 'SHAP Explains Why', desc: 'CPU 45%, Memory 35%, Network 20% contribution breakdown' },
                { step: '5', icon: Zap, title: 'SHERA Optimizes', desc: 'Reduces CPU 5%, Memory 3% → NEW power: 262.5W (32.5% savings)' },
                { step: '6', icon: CloudCog, title: 'Cloud Manager Deploys', desc: 'VM created with optimized resources and transparent metrics' }
              ].map((item, i) => (
                <div key={i} className="relative group">
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl blur-xl opacity-20 group-hover:opacity-40 transition-opacity"></div>
                  <div className="relative bg-slate-900/50 backdrop-blur-sm border border-purple-500/20 rounded-xl p-6 hover:border-purple-500/50 transition-all">
                    <div className="flex items-start space-x-4">
                      <div className="flex-shrink-0">
                        <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center font-black text-xl">{item.step}</div>
                        <div className="w-12 h-14 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center mt-2">
                          <item.icon className="w-6 h-6 text-white" />
                        </div>
                      </div>
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-white mb-2">{item.title}</h3>
                        <p className="text-slate-400 text-sm">{item.desc}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>*/}

            {/* Right: SHAP Feature Importance Visual */}
            <div data-aos="fade-left" className="space-y-6">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-blue-500 rounded-2xl blur-3xl opacity-30 animate-pulse"></div>
                <div className="relative bg-slate-900/50 backdrop-blur-sm border border-emerald-500/20 rounded-2xl p-8">
                  <h3 className="text-2xl font-bold mb-6 flex items-center space-x-3">
                    <Target className="w-7 h-7 text-emerald-400" />
                    <span>SHAP Feature Importance</span>
                  </h3>

                  <div className="space-y-6">
                    {[
                      { icon: Cpu, label: 'CPU Usage', value: 45, color: 'emerald' },
                      { icon: HardDrive, label: 'Memory Consumption', value: 35, color: 'blue' },
                      { icon: Network, label: 'Network Traffic', value: 20, color: 'purple' }
                    ].map((feature, i) => (
                      <div key={i}>
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center space-x-3">
                            <feature.icon className={`w-5 h-5 text-${feature.color}-400`} />
                            <span className="text-white font-semibold">{feature.label}</span>
                          </div>
                          <span className={`text-${feature.color}-400 font-mono font-bold text-lg`}>{feature.value}%</span>
                        </div>
                        <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-1000"
                            style={{
                              width: `${feature.value}%`,
                              background: feature.color === 'emerald'
                                ? 'linear-gradient(to right, #10b981, #34d399)'
                                : feature.color === 'blue'
                                  ? 'linear-gradient(to right, #3b82f6, #60a5fa)'
                                  : 'linear-gradient(to right, #a855f7, #c084fc)'
                            }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-8 p-4 bg-gradient-to-r from-emerald-950/50 to-blue-950/50 rounded-xl border border-emerald-500/20">
                    <p className="text-slate-300 text-sm text-center">
                      <span className="font-mono text-emerald-400">Result:</span> CPU and Memory are primary energy drivers
                    </p>
                  </div>
                </div>
              </div>

              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-teal-500 to-cyan-500 rounded-2xl blur-3xl opacity-30"></div>
                <div className="relative bg-slate-900/50 backdrop-blur-sm border border-teal-500/20 rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-xl font-bold text-white">Energy Savings</h4>
                    <Award className="w-6 h-6 text-teal-400" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center p-4 bg-red-950/30 rounded-xl border border-red-500/20">
                      <div className="text-sm text-slate-400 mb-1">Baseline</div>
                      <div className="text-3xl font-black text-red-400">350W</div>
                    </div>
                    <div className="text-center p-4 bg-emerald-950/30 rounded-xl border border-emerald-500/20">
                      <div className="text-sm text-slate-400 mb-1">Optimized</div>
                      <div className="text-3xl font-black text-emerald-400">262.5W</div>
                    </div>
                  </div>
                  <div className="mt-4 text-center">
                    <div className="text-4xl font-black bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">
                      32.5% Saved
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 bg-black/50 backdrop-blur-sm border-t border-emerald-500/20 py-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <CloudCog className="w-8 h-8 text-emerald-400" />
                <div>
                  <div className="font-bold text-lg">SHERA</div>
                  <div className="text-xs text-slate-500">SHAP-Enhanced Resource Allocation</div>
                </div>
              </div>
              <p className="text-sm text-slate-400">
                AI-powered cloud resource optimization for sustainable infrastructure.
              </p>
            </div>
            <div>
              <h4 className="font-bold mb-4 text-emerald-400">Product</h4>
              <ul className="space-y-2 text-slate-400 text-sm">
                <li><a href="#features" className="hover:text-emerald-400 transition-colors">Features</a></li>
                <li><a href="#about" className="hover:text-emerald-400 transition-colors">About</a></li>
                <li><a href="#how-it-works" className="hover:text-emerald-400 transition-colors">How It Works</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4 text-emerald-400">Company</h4>
              <ul className="space-y-2 text-slate-400 text-sm">
                <li><a href="#about" className="hover:text-emerald-400 transition-colors">About Us</a></li>
                <li><a href="#" className="hover:text-emerald-400 transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-emerald-400 transition-colors">Careers</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4 text-emerald-400">Legal</h4>
              <ul className="space-y-2 text-slate-400 text-sm">
                <li><a href="#" className="hover:text-emerald-400 transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-emerald-400 transition-colors">Terms of Service</a></li>
                <li><a href="#" className="hover:text-emerald-400 transition-colors">Contact</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-emerald-500/20 pt-8 text-center">
            <p className="text-slate-400 text-sm">&copy; 2026 SHERA. Powered by Random Forest ML & SHAP XAI</p>
            <p className="text-xs text-slate-500 mt-2">Based on Google Cloud Efficiency Dataset Research</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;