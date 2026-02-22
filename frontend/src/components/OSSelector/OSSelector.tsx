import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Terminal as TerminalIcon, Cpu, HardDrive, Zap, ArrowLeft, Search, X, ArrowRight } from 'lucide-react';
import { ALL_OS_IMAGES, OS_CATEGORIES, OSImageExtended } from '../../data/osImages';
import { ApiService } from '../../services/api';
import { OSImage } from '../../types';

interface OSSelectorProps {
  onSelect?: (osType: string) => void;
  onBack?: () => void;
}

export function OSSelector({ onSelect, onBack }: OSSelectorProps) {
  const navigate = useNavigate();
  const [images, setImages] = useState<Record<string, OSImageExtended>>(ALL_OS_IMAGES);
  const [backendImages, setBackendImages] = useState<Record<string, OSImage>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const spotlightRef = useRef<HTMLDivElement>(null);

  // Fetch backend images on mount
  useEffect(() => {
    const fetchBackendImages = async () => {
      try {
        setLoading(true);
        const backendImgs = await ApiService.listImages();
        setBackendImages(backendImgs);
        
        // Merge backend images with frontend display data
        // Backend images are the source of truth for what's available
        const mergedImages: Record<string, OSImageExtended> = {};
        
        // Backend is source of truth - use its data
        Object.keys(backendImgs).forEach(key => {
          const backendImg = backendImgs[key] as any;
          
          // Backend provides full metadata (lowercase keys from Go JSON)
          mergedImages[key] = {
            Name: backendImg.name || 'Unknown',
            Image: backendImg.image || '',
            Shell: backendImg.shell || '/bin/sh',
            Description: backendImg.description || '',
            category: (backendImg.category || 'specialized') as any,
            icon: backendImg.icon || '🐧',
            size: backendImg.size || 'Unknown',
            tags: backendImg.tags || [],
            version: backendImg.version || key,
          };
        });
        
        setImages(mergedImages);
      } catch (err) {
        console.error('Failed to fetch backend images:', err);
        const errorMessage = err instanceof Error ? err.message : 'Unknown error';
        console.error('Error details:', errorMessage);
        setError(`Failed to load available images: ${errorMessage}`);
        // Use frontend images as fallback
        setImages(ALL_OS_IMAGES);
      } finally {
        setLoading(false);
      }
    };
    
    fetchBackendImages();
  }, []);

  const handleOSSelect = (osKey: string) => {
    if (onSelect) {
      onSelect(osKey);
    } else {
      navigate(`/terminal/${osKey}`);
    }
  };

  const handleBackClick = () => {
    if (onBack) {
      onBack();
    } else {
      navigate('/');
    }
  };

  // Check if an image is supported by backend
  const isSupported = (key: string) => {
    return key in backendImages;
  };

  // Truncate description to max length
  const truncateDescription = (text: string, maxLength: number = 60) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength).trim() + '...';
  };

  // Filter images based on category and search
  const filteredImages = Object.entries(images).filter(([, image]) => {
    const matchesCategory = selectedCategory === 'all' || image.category === selectedCategory;
    const matchesSearch = searchQuery === '' || 
      image.Name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      image.Description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      image.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
      if (spotlightRef.current) {
        spotlightRef.current.style.left = `${e.clientX}px`;
        spotlightRef.current.style.top = `${e.clientY}px`;
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen animated-gradient">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white text-lg">Initializing...</p>
        </div>
      </div>
    );
  }

  // Don't block the UI on error - show images with a warning banner instead

  return (
    <div className="min-h-screen animated-gradient relative overflow-hidden">
      {/* Liquid blob following cursor */}
      <div 
        className="fixed pointer-events-none"
        style={{
          width: 500,
          height: 500,
          left: mousePos.x,
          top: mousePos.y,
          background: 'radial-gradient(circle, rgba(16, 185, 129, 0.15), transparent 70%)',
          filter: 'blur(60px)',
          transform: 'translate(-50%, -50%)',
          transition: 'left 0.3s ease-out, top 0.3s ease-out',
          zIndex: 1,
        }}
      />
      
      {/* Animated spotlight following cursor */}
      <div ref={spotlightRef} className="spotlight"></div>
      
      {/* Matrix-style code rain background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-10">
        {[...Array(30)].map((_, i) => (
          <div
            key={i}
            className="absolute font-mono text-xs text-emerald-400"
            style={{
              left: `${Math.random() * 100}%`,
              top: `-${Math.random() * 100}px`,
              animation: `float ${10 + Math.random() * 20}s linear infinite`,
              animationDelay: `${Math.random() * 10}s`,
            }}
          >
            {['0','1','$','>', '_', '#', '/', '*'][Math.floor(Math.random() * 8)]}
          </div>
        ))}
      </div>

      {/* Header with glassmorphism */}
      <header className="relative z-10 glass border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 group">
              <div className="relative">
                <TerminalIcon className="w-8 h-8 text-emerald-400 group-hover:text-emerald-300 transition-colors" />
                <div className="absolute inset-0 bg-emerald-500 blur-xl opacity-30 group-hover:opacity-50 transition-opacity"></div>
              </div>
              <h1 className="text-2xl font-bold text-white tracking-tight">
                <span className="font-mono">$</span> OS Playground
              </h1>
            </div>
            <div className="flex gap-4 items-center">
              <button
                onClick={handleBackClick}
                className="flex items-center gap-2 px-4 py-2 text-sm text-gray-300 hover:text-white transition-all hover:scale-105 glass rounded-lg border border-emerald-500/20 hover:border-emerald-500/50 group"
              >
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                <span className="font-mono">Back to Home</span>
              </button>
              <a
                href="#about"
                className="text-sm text-gray-300 hover:text-white transition-colors relative group"
              >
                About
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-emerald-400 to-teal-400 group-hover:w-full transition-all"></span>
              </a>
              <a
                href="#help"
                className="text-sm text-gray-300 hover:text-white transition-colors relative group"
              >
                Help
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-emerald-500 group-hover:w-full transition-all"></span>
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Error warning banner */}
        {error && (
          <div className="mb-6 p-4 bg-amber-500/10 border border-amber-500/30 rounded-xl backdrop-blur-sm">
            <div className="flex items-center gap-2 text-amber-400">
              <span className="text-xl">⚠️</span>
              <div>
                <div className="font-semibold">Using fallback data</div>
                <div className="text-xs text-amber-400/80">{error}</div>
              </div>
            </div>
          </div>
        )}
        
        {/* Title with animation */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <span className="text-emerald-400 text-2xl font-mono">&gt;_</span>
            <h2 className="text-5xl font-bold text-white tracking-tight">
              Choose Your Environment
            </h2>
          </div>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto font-mono">
            {loading ? (
              'Loading available environments...'
            ) : (
              <>
                {Object.keys(backendImages).length} supported environments • {Object.keys(images).length} total options • Instant deployment
              </>
            )}
          </p>
        </div>

        {/* Search and Filter Bar */}
        <div className="mb-8 flex flex-col md:flex-row gap-4 items-center justify-between">
          {/* Search */}
          <div className="relative w-full md:w-96">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search OS, version, or tags..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-12 py-3 glass rounded-xl border-2 border-emerald-500/20 focus:border-emerald-500/50 bg-black/50 text-white placeholder-gray-500 outline-none transition-all font-mono"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Category Pills */}
          <div className="flex flex-wrap gap-2 justify-center">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-4 py-2 rounded-xl font-mono text-sm transition-all ${
                selectedCategory === 'all'
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white border-2 border-emerald-400'
                  : 'glass border-2 border-emerald-500/20 text-gray-400 hover:text-white hover:border-emerald-500/50'
              }`}
            >
              All ({Object.keys(images).length})
            </button>
            {Object.entries(OS_CATEGORIES).map(([key, label]) => {
              const count = Object.values(images).filter(img => img.category === key).length;
              return (
                <button
                  key={key}
                  onClick={() => setSelectedCategory(key)}
                  className={`px-4 py-2 rounded-xl font-mono text-sm transition-all ${
                    selectedCategory === key
                      ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white border-2 border-emerald-400'
                      : 'glass border-2 border-emerald-500/20 text-gray-400 hover:text-white hover:border-emerald-500/50'
                  }`}
                >
                  {label} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Results count */}
        {searchQuery && (
          <div className="mb-6 text-center">
            <p className="text-gray-400 font-mono">
              Found {filteredImages.length} environment{filteredImages.length !== 1 ? 's' : ''}
            </p>
          </div>
        )}

        {/* OS Cards Grid with 3D liquid glass effects */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-16">
          {loading ? (
            <div className="col-span-full text-center py-20">
              <div className="relative w-20 h-20 mx-auto mb-6">
                <div className="absolute inset-0 border-4 border-emerald-500/20 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-t-emerald-500 border-r-teal-500 rounded-full animate-spin"></div>
              </div>
              <p className="text-gray-400 font-mono text-lg">Loading environments...</p>
            </div>
          ) : filteredImages.length === 0 ? (
            <div className="col-span-full text-center py-20">
              <div className="text-6xl mb-4">🔍</div>
              <p className="text-gray-400 font-mono text-lg">No environments found</p>
              <p className="text-gray-500 font-mono text-sm mt-2">Try a different search or category</p>
            </div>
          ) : (
            filteredImages.map(([key, image], index) => (
              <div
                key={key}
                className="card-3d glass liquid rounded-2xl p-4 cursor-pointer group relative overflow-hidden border-2 border-emerald-500/20 hover:border-emerald-500/50 transition-all duration-500"
                style={{ 
                  animationDelay: `${(index % 12) * 0.05}s`,
                  animation: 'fadeIn 0.6s ease-out backwards',
                }}
                onClick={() => handleOSSelect(key)}
              >
                {/* Holographic overlay */}
                <div className="absolute inset-0 holographic opacity-0 group-hover:opacity-10 transition-opacity duration-500"></div>
                
                {/* Data stream effect */}
                <div className="absolute top-0 left-0 w-full h-1 overflow-hidden">
                  <div className="h-full w-1/3 bg-gradient-to-r from-transparent via-emerald-400 to-transparent opacity-0 group-hover:opacity-100 data-stream"></div>
                </div>
                
                <div className="relative z-10 flex flex-col">
                  {/* Header with icon and size */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-12 h-12 relative">
                      <div className="absolute inset-0 bg-emerald-500 rounded-xl blur-lg opacity-20 group-hover:opacity-40 transition-all duration-500"></div>
                      <div className="relative w-full h-full bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border-2 border-emerald-500/30 rounded-xl flex items-center justify-center text-2xl group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 liquid">
                        {image.icon}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] font-mono text-emerald-400 mb-0.5">{image.size}</div>
                      <div className="flex items-center gap-1 justify-end">
                        <div className="text-[10px] font-mono text-gray-500">v{image.version}</div>
                        {isSupported(key) && (
                          <div className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse" title="Available"></div>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  {/* OS Name */}
                  <h3 className="text-lg font-bold text-white mb-2 group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-emerald-400 group-hover:to-teal-400 group-hover:bg-clip-text transition-all font-mono line-clamp-1">
                    {image.Name}
                  </h3>
                  
                  {/* Description */}
                  <p className="text-gray-400 mb-3 text-xs font-mono group-hover:text-gray-300 transition-colors">
                    {truncateDescription(image.Description, 50)}
                  </p>
                  
                  {/* Tags */}
                  <div className="flex flex-wrap gap-1 mb-3">
                    {image.tags.slice(0, 2).map((tag, i) => (
                      <span 
                        key={i}
                        className="px-1.5 py-0.5 bg-emerald-500/10 border border-emerald-500/30 rounded text-[10px] font-mono text-emerald-400"
                      >
                        {tag}
                      </span>
                    ))}
                    {image.tags.length > 2 && (
                      <span className="px-1.5 py-0.5 text-[10px] font-mono text-gray-500">
                        +{image.tags.length - 2}
                      </span>
                    )}
                  </div>
                  
                  {/* Connect button */}
                  <button className="w-full relative px-3 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-lg font-semibold transform group-hover:scale-105 transition-all duration-300 border border-emerald-500/50 group-hover:border-emerald-400 overflow-hidden">
                    <span className="relative z-10 font-mono text-xs flex items-center justify-center gap-1.5">
                      Connect <ArrowRight className="w-3 h-3" />
                    </span>
                    {/* Button shimmer */}
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                  </button>
                </div>
                
                {/* Card corner accent */}
                <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-br from-emerald-500/10 to-transparent rounded-bl-2xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
              </div>
            ))
          )}
        </div>

        {/* Info card with 3D liquid glass */}
        <div className="glass liquid rounded-2xl p-8 max-w-4xl mx-auto border-2 border-emerald-500/20 relative overflow-hidden hover:border-emerald-500/40 transition-all duration-500 card-3d">
          {/* Animated background gradient */}
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 via-teal-500/5 to-cyan-500/5 opacity-0 hover:opacity-100 transition-opacity duration-500"></div>
          
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            {[
              { icon: Zap, value: '5 min', label: 'max session' },
              { icon: Cpu, value: '0.5 vCPU', label: 'per container' },
              { icon: HardDrive, value: '128 MB', label: 'memory limit' },
            ].map((item, i) => (
              <div key={i} className="flex flex-col items-center group/item">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border-2 border-emerald-500/30 flex items-center justify-center mb-4 group-hover/item:scale-110 group-hover/item:rotate-6 transition-all duration-500 liquid relative">
                  <item.icon className="w-8 h-8 text-emerald-400 group-hover/item:scale-110 transition-transform" />
                  {/* Icon glow */}
                  <div className="absolute inset-0 bg-emerald-500 rounded-2xl blur-xl opacity-0 group-hover/item:opacity-50 transition-opacity"></div>
                </div>
                <p className="text-white font-bold mb-1 font-mono text-xl group-hover/item:text-emerald-400 transition-colors neon">
                  {item.value}
                </p>
                <p className="text-gray-400 text-sm font-mono group-hover/item:text-gray-300 transition-colors">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
