import { useEffect, useState } from 'react';
import { ArrowLeft, RotateCw, Timer, Activity, Info, X } from 'lucide-react';

interface SessionBarProps {
  sessionId: string;
  osName: string;
  onBack: () => void;
  onReset: () => void;
  onExit?: () => void;
  osInfo?: {
    image: string;
    shell: string;
    description: string;
    tags: string[];
    size: string;
  };
}

export function SessionBar({ sessionId, osName, onBack, onReset, onExit, osInfo }: SessionBarProps) {
  const [sessionAge, setSessionAge] = useState(0); // Session age in seconds
  const [showInfo, setShowInfo] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const maxAge = 900; // 15 minutes max session age
  
  const handleExit = async () => {
    if (!onExit) return;
    setIsExiting(true);
    try {
      await onExit();
    } catch (err) {
      console.error('Exit failed:', err);
      setIsExiting(false);
    }
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setSessionAge((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getTimeColor = () => {
    const remaining = maxAge - sessionAge;
    if (remaining > 600) return 'text-green-400'; // > 10 min remaining
    if (remaining > 300) return 'text-yellow-400'; // > 5 min remaining
    return 'text-red-400'; // < 5 min remaining
  };

  const getProgressWidth = () => {
    return `${(sessionAge / maxAge) * 100}%`;
  };

  return (
    <div className="bg-black/90 backdrop-blur-xl border-b border-white/10 relative overflow-visible z-50">
      {/* Animated progress bar */}
      <div className="absolute bottom-0 left-0 h-1 bg-emerald-500 transition-all duration-1000" 
           style={{ width: getProgressWidth() }}></div>
      
      <div className="px-6 py-4 flex items-center justify-between relative z-20">
        <div className="flex items-center gap-6">
          
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
              <span className="text-sm font-semibold text-white">{osName}</span>
            </div>
            
            {/* Info button with hover tooltip */}
            {osInfo && (
              <div className="relative">
                <button
                  onMouseEnter={() => setShowInfo(true)}
                  onMouseLeave={() => setShowInfo(false)}
                  className="p-1 rounded-lg bg-white/5 hover:bg-white/10 transition-colors relative z-10"
                >
                  <Info className="w-4 h-4 text-gray-400 hover:text-emerald-400 transition-colors" />
                </button>
                
                {/* Info tooltip - positioned absolutely with high z-index */}
                {showInfo && (
                  <div 
                    className="fixed top-20 left-6 w-80 bg-gray-900/95 backdrop-blur-xl rounded-xl p-4 border-2 border-emerald-500/50 shadow-2xl animate-fade-in"
                    style={{ zIndex: 9999 }}
                    onMouseEnter={() => setShowInfo(true)}
                    onMouseLeave={() => setShowInfo(false)}
                  >
                    <div className="space-y-3">
                      <div>
                        <div className="text-xs text-gray-500 font-mono mb-1">IMAGE</div>
                        <div className="text-sm text-white font-mono">{osInfo.image}</div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-500 font-mono mb-1">SHELL</div>
                        <div className="text-sm text-emerald-400 font-mono">{osInfo.shell}</div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-500 font-mono mb-1">SIZE</div>
                        <div className="text-sm text-white font-mono">{osInfo.size}</div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-500 font-mono mb-1">DESCRIPTION</div>
                        <div className="text-sm text-gray-300">{osInfo.description}</div>
                      </div>
                      {osInfo.tags.length > 0 && (
                        <div>
                          <div className="text-xs text-gray-500 font-mono mb-1">TAGS</div>
                          <div className="flex flex-wrap gap-1">
                            {osInfo.tags.map((tag, i) => (
                              <span key={i} className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/30 rounded text-xs text-emerald-400">
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                      <div className="pt-2 border-t border-white/10">
                        <div className="text-[10px] text-gray-500 font-mono">
                          💡 Max 15m total • Auto-cleanup after 5m idle
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2 text-gray-400">
              <Activity className="w-4 h-4" />
              <span className="font-mono text-xs">{sessionId.slice(0, 8)}</span>
            </div>
            
            <div className="h-6 w-px bg-white/10"></div>
            
            <div 
              className={`flex items-center gap-2 font-mono ${getTimeColor()}`}
              title="Session age (max 15m total, auto-cleanup after 5m idle)"
            >
              <Timer className="w-4 h-4" />
              <div className="flex flex-col">
                <span className="font-semibold text-xs">{formatTime(sessionAge)}</span>
                <span className="text-[10px] text-gray-500">of 15m</span>
              </div>
            </div>
          </div>
          
          <div className="h-6 w-px bg-white/10"></div>
          
          {onExit && (
            <button
              onClick={handleExit}
              disabled={isExiting}
              className="group flex items-center gap-2 px-3 py-2 text-sm bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 hover:border-red-500/50 rounded-lg transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
              title="Close session and free resources"
            >
              {isExiting ? (
                <>
                  <div className="w-4 h-4 border-2 border-red-400/30 border-t-red-400 rounded-full animate-spin"></div>
                  <span className="font-medium text-red-400">Closing...</span>
                </>
              ) : (
                <>
                  <X className="w-4 h-4 text-red-400" />
                  <span className="font-medium text-red-400">Close Session</span>
                </>
              )}
            </button>
          )}
          
          <button
            onClick={onReset}
            className="group flex items-center gap-2 px-3 py-2 text-sm bg-white/5 hover:bg-white/10 border border-white/10 hover:border-emerald-500/50 rounded-lg transition-all hover:scale-105"
            title="Restart with a fresh container"
          >
            <RotateCw className="w-4 h-4 text-emerald-400 group-hover:rotate-180 transition-transform duration-500" />
            <span className="font-medium text-white">Restart</span>
          </button>
        </div>
      </div>
    </div>
  );
}
