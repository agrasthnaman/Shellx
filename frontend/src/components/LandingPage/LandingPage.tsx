import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Terminal, Rocket, Shield, Zap, ArrowRight, Code, Server, Lock, Cpu } from 'lucide-react';
import { AnimatedBackground } from './AnimatedBackground';
import { CodeRain } from './CodeRain';
import { TypingText } from './TypingText';
import { GlitchText } from './GlitchText';
import { FloatingTerminal } from './FloatingTerminal';
import { CursorFollower } from './CursorFollower';
import { LiquidBlob } from './LiquidBlob';

interface LandingPageProps {
  onGetStarted?: () => void;
}

export function LandingPage({ onGetStarted }: LandingPageProps) {
  const navigate = useNavigate();
  const [scrollY, setScrollY] = useState(0);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [ripples, setRipples] = useState<Array<{ id: number; x: number; y: number }>>([]);
  const [isLaunching, setIsLaunching] = useState(false);
  const [breathScale, setBreathScale] = useState(1);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    // Breathing animation
    let animationId: number;
    const breathe = () => {
      setBreathScale(1 + Math.sin(Date.now() / 2000) * 0.02);
      animationId = requestAnimationFrame(breathe);
    };
    breathe();

    const handleScroll = () => setScrollY(window.scrollY);
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });

      // Magnetic button effect
      if (buttonRef.current) {
        const rect = buttonRef.current.getBoundingClientRect();
        const buttonCenterX = rect.left + rect.width / 2;
        const buttonCenterY = rect.top + rect.height / 2;
        const distance = Math.sqrt(
          Math.pow(e.clientX - buttonCenterX, 2) + Math.pow(e.clientY - buttonCenterY, 2)
        );

        if (distance < 200) {
          const angle = Math.atan2(e.clientY - buttonCenterY, e.clientX - buttonCenterX);
          const pullStrength = Math.max(0, 1 - distance / 200) * 20;
          const offsetX = Math.cos(angle) * pullStrength;
          const offsetY = Math.sin(angle) * pullStrength;
          buttonRef.current.style.transform = `translate(${offsetX}px, ${offsetY}px) scale(1.05)`;
        } else {
          buttonRef.current.style.transform = 'translate(0, 0) scale(1)';
        }
      }
    };

    const handleClick = (e: MouseEvent) => {
      const newRipple = { id: Date.now(), x: e.clientX, y: e.clientY };
      setRipples(prev => [...prev, newRipple]);
      setTimeout(() => {
        setRipples(prev => prev.filter(r => r.id !== newRipple.id));
      }, 1000);
    };

    window.addEventListener('scroll', handleScroll);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('click', handleClick);
    
    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('click', handleClick);
    };
  }, []);

  const handleLaunch = () => {
    setIsLaunching(true);

    // Transition after animation
    setTimeout(() => {
      if (onGetStarted) {
        onGetStarted();
      } else {
        navigate('/environments');
      }
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-black text-white overflow-hidden relative">
      {/* Matrix code rain */}
      <CodeRain />
      
      {/* Liquid blobs following cursor */}
      <LiquidBlob color="#10b981" size={400} speed={15} />
      <LiquidBlob color="#14b8a6" size={300} speed={25} />
      <LiquidBlob color="#06b6d4" size={500} speed={35} />
      
      {/* Cursor trail effect */}
      <CursorFollower />
      
      {/* Particle network background */}
      <AnimatedBackground />
      
      {/* Click ripples */}
      {ripples.map(ripple => (
        <div
          key={ripple.id}
          className="ripple"
          style={{ left: ripple.x, top: ripple.y }}
        />
      ))}

      {/* Scanline effect */}
      <div className="scanline"></div>

      {/* Grid background */}
      <div className="fixed inset-0 pointer-events-none opacity-10">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse">
              <path d="M 50 0 L 0 0 0 50" fill="none" stroke="rgba(16, 185, 129, 0.3)" strokeWidth="0.5"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      {/* Floating terminal windows */}
      <div 
        className="fixed inset-0 pointer-events-none" 
        style={{ 
          zIndex: 5,
          opacity: isLaunching ? 0 : 1,
          transform: isLaunching ? 'translateY(100vh) rotate(20deg)' : 'translateY(0) rotate(0deg)',
          transition: 'all 1.2s cubic-bezier(0.6, 0, 0.8, 0)',
        }}
      >
        <FloatingTerminal position={{ x: 5, y: 15 }} delay={0} />
        <FloatingTerminal position={{ x: 75, y: 60 }} delay={2000} />
      </div>

      {/* White flash overlay on launch */}
      {isLaunching && (
        <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 9999 }}>
          <div 
            className="absolute inset-0 bg-emerald-500"
            style={{ animation: 'flash 0.8s ease-out forwards' }}
          />
        </div>
      )}

      {/* Hero Section */}
      <section 
        className="relative min-h-screen flex items-center justify-center px-4"
        style={{
          opacity: isLaunching ? 0 : 1,
          transform: isLaunching ? 'translateY(100vh)' : 'translateY(0)',
          transition: 'all 1.5s cubic-bezier(0.5, 0, 0.75, 0)',
        }}
      >
        <div className="max-w-7xl mx-auto text-center relative z-10">
          {/* 3D Terminal Server Icon */}
          <div className="mb-8 inline-block">
            <div 
              className="relative transition-transform duration-200 ease-out"
              style={{
                transform: `
                  translateY(${scrollY * 0.3}px) 
                  rotateY(${(mousePos.x - window.innerWidth / 2) / 30}deg) 
                  rotateX(${-(mousePos.y - window.innerHeight / 2) / 30}deg) 
                  scale(${breathScale})
                `,
                transformStyle: 'preserve-3d',
                filter: `drop-shadow(0 0 40px rgba(16, 185, 129, 0.8))`,
              }}
            >
              <div className="w-64 h-64 mx-auto relative">
                {/* Main terminal window */}
                <div className="absolute inset-8 glass liquid rounded-3xl border-4 border-emerald-500/50 overflow-hidden">
                  {/* Terminal header */}
                  <div className="h-8 bg-gradient-to-r from-emerald-500/30 to-teal-500/30 border-b border-emerald-500/50 flex items-center px-3 gap-2">
                    <div className="flex gap-1.5">
                      <div className="w-3 h-3 rounded-full bg-red-500/80 animate-pulse"></div>
                      <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
                      <div className="w-3 h-3 rounded-full bg-green-500/80 animate-pulse"></div>
                    </div>
                    <div className="flex-1 text-center text-xs font-mono text-emerald-400">terminal</div>
                  </div>
                  
                  {/* Terminal content */}
                  <div className="p-4 font-mono text-xs space-y-2">
                    <div className="text-emerald-400">$ docker ps</div>
                    <div className="text-gray-400">RUNNING...</div>
                    <div className="text-cyan-400">&gt; 3 containers</div>
                    <div className="flex items-center gap-2 mt-2">
                      <div className="w-2 h-2 bg-emerald-400 rounded-full animate-ping"></div>
                      <div className="text-emerald-400 animate-pulse">_</div>
                    </div>
                  </div>
                </div>

                {/* Floating server indicators around terminal */}
                <div className="absolute inset-0">
                  {[
                    { icon: Server, delay: 0, pos: 0 },
                    { icon: Terminal, delay: 0.3, pos: 1 },
                    { icon: Cpu, delay: 0.6, pos: 2 },
                    { icon: Code, delay: 0.9, pos: 3 },
                  ].map((item, i) => {
                    const Icon = item.icon;
                    const angle = (i * 90) * (Math.PI / 180);
                    return (
                      <div
                        key={i}
                        className="absolute"
                        style={{
                          left: `${50 + Math.cos(angle) * 45}%`,
                          top: `${50 + Math.sin(angle) * 45}%`,
                          animation: `float ${3 + i * 0.5}s ease-in-out infinite`,
                          animationDelay: `${item.delay}s`,
                        }}
                      >
                        <div className="glass rounded-xl p-2 border border-emerald-500/50 backdrop-blur-xl">
                          <Icon className="w-6 h-6 text-emerald-400" />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Data particles */}
                <div className="absolute inset-0">
                  {[...Array(12)].map((_, i) => (
                    <div
                      key={i}
                      className="absolute w-1.5 h-1.5 bg-emerald-400 rounded-full"
                      style={{
                        left: `${50 + Math.cos(i * 30) * 40}%`,
                        top: `${50 + Math.sin(i * 30) * 40}%`,
                        animation: `ping ${2 + i * 0.2}s cubic-bezier(0, 0, 0.2, 1) infinite`,
                        animationDelay: `${i * 0.1}s`,
                        opacity: 0.6,
                      }}
                    ></div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Main headline with glitch effect */}
          <h1 className="text-7xl md:text-9xl font-bold mb-8 relative">
            <div className="inline-block" style={{ transform: `translateX(${scrollY * 0.1}px)` }}>
              <GlitchText text="Isolated" className="text-white" />
            </div>
            <br />
            <div 
              className="inline-block relative"
              style={{ transform: `translateX(${-scrollY * 0.1}px)` }}
            >
              <span className="text-transparent bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 bg-clip-text neon font-extrabold">
                Environments
              </span>
              {/* Extra glow layer */}
              <span 
                className="absolute inset-0 text-transparent bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 bg-clip-text blur-sm opacity-70"
                aria-hidden="true"
              >
                Environments
              </span>
            </div>
            <br />
            <div className="inline-block text-white" style={{ transform: `translateX(${scrollY * 0.05}px)` }}>
              On Demand
            </div>
          </h1>

          <p className="text-xl md:text-2xl text-gray-400 mb-4 max-w-3xl mx-auto">
            Spin up Linux containers in seconds. Full terminal access. Zero configuration.
          </p>
          
          <div className="text-2xl mb-12 font-mono">
            <span className="text-gray-500">$ </span>
            <TypingText 
              texts={[
                'docker run -it alpine',
                'ssh into ubuntu',
                'test your scripts',
                'learn linux commands',
                'sudo everything'
              ]}
            />
          </div>

          {/* CTA Button with magnetic effect and particles */}
          <div className="relative inline-block">
            {/* Orbiting particles around button */}
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="absolute w-3 h-3 bg-emerald-400 rounded-full"
                style={{
                  left: '50%',
                  top: '50%',
                  transform: `rotate(${i * 60}deg) translateX(100px) rotate(-${i * 60}deg)`,
                  animation: `spin ${3 + i * 0.5}s linear infinite`,
                  animationDelay: `${i * 0.2}s`,
                  opacity: 0.6,
                }}
              />
            ))}
            
            <button
              ref={buttonRef}
              onClick={handleLaunch}
              disabled={isLaunching}
              className="magnetic group relative inline-flex items-center gap-3 px-12 py-6 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-2xl text-2xl font-bold overflow-hidden transition-all duration-300 shadow-2xl shadow-emerald-500/30 hover:shadow-emerald-500/60 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                transform: isLaunching ? 'scale(1.2)' : undefined,
                transition: 'transform 0.5s ease-out',
              }}
            >
              <span className="relative z-10">Launch Playground</span>
              <ArrowRight className="w-8 h-8 relative z-10 group-hover:translate-x-2 transition-transform" />
              
              {/* Animated background layers */}
              <div className="absolute inset-0 bg-gradient-to-r from-teal-500 to-cyan-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <div className="absolute inset-0 holographic opacity-0 group-hover:opacity-30 transition-opacity"></div>
              
              {/* Shimmer effect */}
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
              
              {/* Pulse rings */}
              <div className="absolute inset-0 rounded-2xl border-2 border-emerald-400 opacity-0 group-hover:opacity-100 group-hover:scale-110 transition-all duration-500"></div>
              <div className="absolute inset-0 rounded-2xl border-2 border-teal-400 opacity-0 group-hover:opacity-100 group-hover:scale-125 transition-all duration-700"></div>
            </button>
          </div>

          {/* Stats with hover effects and scroll animations */}
          <div className="mt-20 grid grid-cols-3 gap-8 max-w-3xl mx-auto">
            {[
              { value: '3', label: 'OS Options', icon: Server },
              { value: '<3s', label: 'Spin Up Time', icon: Zap },
              { value: '100%', label: 'Isolated', icon: Shield },
            ].map((stat, i) => (
              <div 
                key={i} 
                className="group text-center glass liquid rounded-2xl p-6 border border-emerald-500/20 hover:border-emerald-500/50 transition-all card-3d cursor-pointer relative overflow-hidden"
                style={{ 
                  animation: `fadeIn 0.8s ease-out ${i * 0.2}s both`,
                  opacity: scrollY > 50 ? 1 : 0,
                  transform: scrollY > 50 ? `translateY(0) scale(1)` : `translateY(50px) scale(0.8)`,
                  transition: 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
                  transitionDelay: `${i * 0.1}s`,
                }}
              >
                {/* Shimmer effect on hover */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-emerald-400/10 to-transparent data-stream"></div>
                </div>
                
                <stat.icon className="w-8 h-8 mx-auto mb-3 text-emerald-400 group-hover:rotate-12 group-hover:scale-125 transition-all duration-300" />
                <div className="text-5xl font-bold text-emerald-400 mb-2 neon group-hover:scale-110 transition-transform">{stat.value}</div>
                <div className="text-sm text-gray-400 font-mono">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 border-2 border-emerald-500/50 rounded-full p-1">
            <div className="w-1 h-3 bg-emerald-400 rounded-full mx-auto animate-pulse"></div>
          </div>
        </div>
      </section>

      {/* Feature Section 1 - Terminal Power */}
      <section 
        className="relative py-32 px-4"
        style={{
          opacity: isLaunching ? 0 : 1,
          transform: isLaunching ? 'translateY(100vh) rotate(-10deg)' : 'translateY(0) rotate(0deg)',
          transition: 'all 1.3s cubic-bezier(0.6, 0, 0.8, 0) 0.2s',
        }}
      >
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div 
              className="relative group"
              style={{
                transform: `translateX(${Math.max(0, 300 - scrollY)}px)`, 
                opacity: Math.min(1, scrollY / 500) 
              }}
            >
              <div 
                className="glass liquid rounded-3xl p-8 border border-emerald-500/20 hover:border-emerald-500/50 transition-all card-3d relative overflow-hidden"
                style={{
                  opacity: Math.min(1, scrollY / 500),
                  transform: `translateX(${Math.max(0, 300 - scrollY)}px) ${scrollY > 200 ? 'rotateY(5deg)' : ''}`,
                }}
              >
                {/* Holographic overlay */}
                <div className="absolute inset-0 holographic opacity-0 group-hover:opacity-10 transition-opacity"></div>
                
                {/* Terminal header */}
                <div className="flex items-center gap-2 mb-4 pb-3 border-b border-emerald-500/20">
                  <Terminal className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-mono text-gray-500">bash</span>
                  <div className="ml-auto flex gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500/50 hover:bg-red-500 transition-colors cursor-pointer"></div>
                    <div className="w-3 h-3 rounded-full bg-yellow-500/50 hover:bg-yellow-500 transition-colors cursor-pointer"></div>
                    <div className="w-3 h-3 rounded-full bg-green-500/50 hover:bg-green-500 transition-colors cursor-pointer animate-pulse"></div>
                  </div>
                </div>
                
                <div className="space-y-3 font-mono text-sm relative z-10">
                  <div className="flex items-center gap-2 group/line hover:bg-emerald-500/5 px-2 py-1 rounded transition-colors">
                    <span className="text-emerald-400">$</span>
                    <span className="text-gray-400">docker run -it alpine:3.19</span>
                  </div>
                  <div className="flex items-center gap-2 group/line hover:bg-teal-500/5 px-2 py-1 rounded transition-colors">
                    <span className="text-teal-400">#</span>
                    <span className="text-gray-400">apk add python3 nodejs npm</span>
                  </div>
                  <div className="flex items-center gap-2 group/line hover:bg-cyan-500/5 px-2 py-1 rounded transition-colors">
                    <span className="text-cyan-400">&gt;</span>
                    <span className="text-gray-400">python3 app.py</span>
                  </div>
                  <div className="text-emerald-400 px-2">
                    <span className="inline-block w-2 h-2 bg-emerald-400 rounded-full mr-2 animate-ping"></span>
                    Server running on port 8000...
                  </div>
                </div>
                
                {/* Data stream effect */}
                <div className="absolute top-0 left-0 w-full h-1 overflow-hidden">
                  <div className="h-full w-1/3 bg-gradient-to-r from-transparent via-emerald-400 to-transparent data-stream"></div>
                </div>
              </div>
            </div>

            <div 
              className="relative z-10"
              style={{ transform: `translateX(${-Math.max(0, 300 - scrollY)}px)`, opacity: Math.min(1, scrollY / 500) }}
            >
              <div className="inline-block px-4 py-2 bg-emerald-500/10 border border-emerald-500/30 rounded-full mb-4">
                <span className="text-emerald-400 font-mono text-sm">#01</span>
              </div>
              <h2 className="text-5xl font-bold mb-6">
                Full Terminal
                <br />
                <span className="text-emerald-400">Access</span>
              </h2>
              <p className="text-gray-400 text-lg mb-6">
                Complete control over your container environment. Install packages, run scripts, 
                test deployments - all from your browser.
              </p>
              <ul className="space-y-3">
                <li className="flex items-center gap-3 text-gray-300">
                  <div className="w-2 h-2 bg-emerald-400 rounded-full"></div>
                  Root access by default
                </li>
                <li className="flex items-center gap-3 text-gray-300">
                  <div className="w-2 h-2 bg-emerald-400 rounded-full"></div>
                  All standard Linux tools
                </li>
                <li className="flex items-center gap-3 text-gray-300">
                  <div className="w-2 h-2 bg-emerald-400 rounded-full"></div>
                  Real-time I/O streaming
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Section 2 - Security */}
      <section 
        className="relative py-32 px-4"
        style={{
          opacity: isLaunching ? 0 : 1,
          transform: isLaunching ? 'translateY(100vh) rotate(15deg)' : 'translateY(0) rotate(0deg)',
          transition: 'all 1.4s cubic-bezier(0.6, 0, 0.8, 0) 0.3s',
        }}
      >
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div 
              className="relative z-10 md:order-2"
              style={{ transform: `translateY(${Math.max(0, 800 - scrollY) * 0.3}px)`, opacity: Math.min(1, (scrollY - 500) / 500) }}
            >
              <div className="inline-block px-4 py-2 bg-emerald-500/10 border border-emerald-500/30 rounded-full mb-4">
                <span className="text-emerald-400 font-mono text-sm">#02</span>
              </div>
              <h2 className="text-5xl font-bold mb-6">
                Bulletproof
                <br />
                <span className="text-emerald-400">Isolation</span>
              </h2>
              <p className="text-gray-400 text-lg mb-6">
                Each session runs in a completely isolated Docker container with strict 
                resource limits and no network access.
              </p>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { icon: Shield, label: 'Network: None' },
                  { icon: Lock, label: 'Caps: Dropped' },
                  { icon: Server, label: '128MB RAM' },
                  { icon: Zap, label: '0.5 vCPU' },
                ].map((item, i) => (
                  <div 
                    key={i}
                    className="glass liquid rounded-2xl p-4 border border-emerald-500/20 hover:border-emerald-500/50 card-3d group cursor-pointer"
                    style={{
                      opacity: scrollY > 600 ? 1 : 0,
                      transform: scrollY > 600 ? 'translateY(0) scale(1)' : 'translateY(30px) scale(0.9)',
                      transition: `all 0.6s cubic-bezier(0.4, 0, 0.2, 1) ${i * 0.1}s`,
                    }}
                  >
                    <item.icon className="w-8 h-8 text-emerald-400 mb-2 group-hover:scale-110 group-hover:rotate-12 transition-all" />
                    <div className="text-sm font-mono text-gray-400">{item.label}</div>
                  </div>
                ))}
              </div>
            </div>

            <div 
              className="relative md:order-1"
              style={{ transform: `translateY(${Math.max(0, 800 - scrollY) * 0.3}px)`, opacity: Math.min(1, (scrollY - 500) / 500) }}
            >
              <div className="relative w-full aspect-square max-w-md mx-auto">
                {/* Security shield visualization */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-48 h-56 relative">
                    <Shield className="w-full h-full text-emerald-500/20" strokeWidth={1} />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Lock className="w-24 h-24 text-emerald-400 animate-pulse" />
                    </div>
                  </div>
                </div>
                
                {/* Orbiting security elements */}
                {[0, 120, 240].map((angle, i) => (
                  <div
                    key={i}
                    className="absolute top-1/2 left-1/2 w-12 h-12 -ml-6 -mt-6"
                    style={{
                      transform: `rotate(${angle + scrollY * 0.1}deg) translateX(120px) rotate(-${angle + scrollY * 0.1}deg)`,
                    }}
                  >
                    <div className="w-full h-full glass rounded-xl border border-emerald-500/30 flex items-center justify-center">
                      <Terminal className="w-6 h-6 text-emerald-400" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Section 3 - Speed */}
      <section 
        className="relative py-32 px-4"
        style={{
          opacity: isLaunching ? 0 : 1,
          transform: isLaunching ? 'translateY(100vh) rotate(-15deg)' : 'translateY(0) rotate(0deg)',
          transition: 'all 1.5s cubic-bezier(0.6, 0, 0.8, 0) 0.4s',
        }}
      >
        <div className="max-w-7xl mx-auto text-center">
          <div 
            className="inline-block px-4 py-2 bg-emerald-500/10 border border-emerald-500/30 rounded-full mb-8"
            style={{ opacity: Math.min(1, (scrollY - 1200) / 500) }}
          >
            <span className="text-emerald-400 font-mono text-sm">#03</span>
          </div>
          
          <h2 
            className="text-6xl font-bold mb-6"
            style={{ opacity: Math.min(1, (scrollY - 1200) / 500), transform: `translateY(${Math.max(0, 1400 - scrollY) * 0.2}px)` }}
          >
            Launch in <span className="text-emerald-400">Seconds</span>
          </h2>
          
          <p 
            className="text-gray-400 text-xl mb-16 max-w-2xl mx-auto"
            style={{ opacity: Math.min(1, (scrollY - 1200) / 500), transform: `translateY(${Math.max(0, 1400 - scrollY) * 0.2}px)` }}
          >
            Pre-warmed containers and optimized infrastructure mean you're coding faster than you can say "docker run"
          </p>

          <div className="relative max-w-4xl mx-auto">
            <div 
              className="flex items-center justify-between mb-8"
              style={{
                opacity: scrollY > 1300 ? 1 : 0,
                transform: scrollY > 1300 ? 'translateX(0)' : 'translateX(-100px)',
                transition: 'all 0.8s cubic-bezier(0.4, 0, 0.2, 1)',
              }}
            >
              <div className="text-left w-full">
                <div className="text-sm text-gray-500 mb-1">Traditional Setup</div>
                <div className="h-12 bg-red-500/20 border border-red-500/30 rounded-lg flex items-center justify-center px-4 glass" style={{ width: '400px' }}>
                  <span className="text-red-400 font-mono">~60 seconds</span>
                </div>
              </div>
            </div>
            
            <div 
              className="flex items-center justify-between"
              style={{
                opacity: scrollY > 1400 ? 1 : 0,
                transform: scrollY > 1400 ? 'translateX(0) scale(1)' : 'translateX(-50px) scale(0.9)',
                transition: 'all 0.8s cubic-bezier(0.4, 0, 0.2, 1) 0.3s',
              }}
            >
              <div className="text-left w-full">
                <div className="text-sm text-gray-500 mb-1">Shellx</div>
                <div className="h-12 bg-emerald-500/20 border border-emerald-500/30 rounded-lg flex items-center justify-center px-4 pulse-glow glass liquid" style={{ width: '80px' }}>
                  <span className="text-emerald-400 font-mono neon">&lt;3s</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section 
        className="relative py-32 px-4"
        style={{
          opacity: isLaunching ? 0 : (scrollY > 1600 ? 1 : 0),
          transform: isLaunching 
            ? 'translateY(100vh) rotate(10deg)' 
            : (scrollY > 1600 ? 'translateY(0) scale(1)' : 'translateY(100px) scale(0.95)'),
          transition: isLaunching 
            ? 'all 1.6s cubic-bezier(0.6, 0, 0.8, 0) 0.5s'
            : 'all 1s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      >
        <div className="max-w-4xl mx-auto text-center">
          <div className="relative inline-block mb-8">
            <Rocket 
              className="w-24 h-24 mx-auto text-emerald-400 animate-bounce" 
              style={{
                filter: 'drop-shadow(0 0 20px rgba(16, 185, 129, 0.6))',
              }}
            />
            {/* Rocket trail particles */}
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="absolute w-2 h-2 bg-emerald-400 rounded-full"
                style={{
                  bottom: '0',
                  left: '50%',
                  animation: `rocketTrail ${1 + i * 0.2}s ease-out infinite`,
                  animationDelay: `${i * 0.1}s`,
                  opacity: 0.6 - i * 0.1,
                }}
              />
            ))}
          </div>
          <h2 className="text-6xl font-bold mb-6">
            Ready to <span className="text-transparent bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 bg-clip-text neon">Launch</span>?
          </h2>
          <p className="text-gray-400 text-xl mb-12">
            Choose your environment and start coding in seconds
          </p>
          <button
            onClick={handleLaunch}
            disabled={isLaunching}
            className="group relative inline-flex items-center gap-3 px-12 py-6 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-2xl text-2xl font-bold overflow-hidden transition-all duration-300 hover:scale-110 hover:shadow-2xl hover:shadow-emerald-500/50 disabled:opacity-50 disabled:cursor-not-allowed card-3d"
          >
            <span className="relative z-10">Get Started</span>
            <ArrowRight className="w-8 h-8 relative z-10 group-hover:translate-x-2 transition-transform" />
            <div className="absolute inset-0 bg-gradient-to-r from-teal-500 to-cyan-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="absolute inset-0 holographic opacity-0 group-hover:opacity-20 transition-opacity"></div>
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer 
        className="relative border-t border-emerald-500/10 py-8 px-4"
        style={{
          opacity: isLaunching ? 0 : 1,
          transform: isLaunching ? 'translateY(100vh)' : 'translateY(0)',
          transition: 'all 1.7s cubic-bezier(0.6, 0, 0.8, 0) 0.6s',
        }}
      >
        <div className="max-w-7xl mx-auto flex justify-between items-center text-gray-500 text-sm">
          <div className="font-mono">© 2026 Shellx</div>
          <div className="flex gap-6">
            <a href="#" className="hover:text-emerald-400 transition-colors">GitHub</a>
            <a href="#" className="hover:text-emerald-400 transition-colors">Docs</a>
            <a href="#" className="hover:text-emerald-400 transition-colors">Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
