import { Routes, Route, useNavigate, useParams } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { LandingPage } from './components/LandingPage';
import { OSSelector } from './components/OSSelector';
import { Terminal } from './components/Terminal';
import { SessionBar } from './components/SessionBar';
import { FileManager } from './components/FileManager';
import { useSession } from './hooks/useSession';
import { ApiService } from './services/api';
import { ALL_OS_IMAGES, mapToBackendKey } from './data/osImages';
import { OSImage } from './types';

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/environments" element={<OSSelector />} />
      <Route path="/terminal/:osType" element={<TerminalView />} />
    </Routes>
  );
}

function TerminalView() {
  const { osType } = useParams<{ osType: string }>();
  const navigate = useNavigate();
  const [backendImages, setBackendImages] = useState<Record<string, OSImage>>({});
  const [isExiting, setIsExiting] = useState(false);
  
  // Fetch backend images
  useEffect(() => {
    ApiService.listImages().then(setBackendImages).catch(console.error);
  }, []);
  
  // Map frontend key to backend key
  const backendKey = osType ? mapToBackendKey(osType) : null;
  const { session, loading, error, reset } = useSession(backendKey);

  const handleBack = () => {
    navigate('/environments');
  };

  const handleReset = () => {
    // Trigger a re-render by navigating away and back
    navigate('/environments');
    setTimeout(() => {
      if (osType) {
        navigate(`/terminal/${osType}`);
      }
    }, 100);
  };

  const handleExit = async () => {
    // Clean up session and navigate back
    setIsExiting(true);
    await reset();
    navigate('/environments');
  };

  const handleSessionEnd = () => {
    // Session ended naturally, navigate back
    navigate('/environments');
  };

  // Show loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen animated-gradient">
        <div className="glass rounded-2xl p-12 text-center">
          <div className="relative w-20 h-20 mx-auto mb-6">
            <div className="absolute inset-0 border-4 border-emerald-500/20 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-t-emerald-500 border-r-teal-500 rounded-full animate-spin"></div>
            <div className="absolute inset-2 border-4 border-t-teal-500 border-r-emerald-500 rounded-full animate-spin" style={{animationDirection: 'reverse', animationDuration: '1s'}}></div>
          </div>
          <p className="text-xl text-white font-semibold mb-2">Initializing Container</p>
          <p className="text-gray-400 text-sm">Setting up your isolated environment...</p>
        </div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen animated-gradient">
        <div className="glass rounded-2xl p-12 text-center max-w-md">
          <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center mx-auto mb-4">
            <span className="text-4xl">⚠️</span>
          </div>
          <p className="text-red-400 text-lg mb-6">Error: {error}</p>
          <button
            onClick={handleBack}
            className="px-8 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-semibold hover:scale-105 transition-transform border border-emerald-500/50"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  // Show terminal session
  if (session) {
    // Get OS info from backend (source of truth)
    const backendImage = backendKey ? backendImages[backendKey] : null;
    const frontendImage = osType ? ALL_OS_IMAGES[osType] : null;
    
    // Use backend data, fallback to frontend for display
    const displayName = (backendImage?.name || backendImage?.Name || frontendImage?.Name || osType || 'Unknown') as string;
    
    // Prepare OS info for the info tooltip
    const osInfoData = backendImage ? {
      image: (backendImage.image || backendImage.Image) as string,
      shell: (backendImage.shell || backendImage.Shell) as string,
      description: (backendImage.description || backendImage.Description) as string,
      tags: (backendImage.tags || []) as string[],
      size: (backendImage.size || 'Unknown') as string,
    } : undefined;
    
    return (
      <div className="flex flex-col h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 relative">
        <SessionBar
          sessionId={session.sessionId}
          osName={displayName}
          onBack={handleBack}
          onReset={handleReset}
          onExit={handleExit}
          osInfo={osInfoData}
        />
        <div className="flex-1 overflow-hidden relative z-0">
          <div className="absolute inset-0 bg-[#1e1e1e]">
            <Terminal sessionId={session.sessionId} onSessionEnd={handleSessionEnd} />
          </div>
        </div>
        <FileManager sessionId={session.sessionId} />
        
        {/* Exit loading overlay */}
        {isExiting && (
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="glass rounded-2xl p-8 text-center border border-red-500/30">
              <div className="relative w-16 h-16 mx-auto mb-4">
                <div className="absolute inset-0 border-4 border-red-500/20 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-t-red-500 border-r-red-400 rounded-full animate-spin"></div>
              </div>
              <p className="text-lg text-white font-semibold mb-2">Closing Session</p>
              <p className="text-gray-400 text-sm">Cleaning up resources...</p>
            </div>
          </div>
        )}
      </div>
    );
  }

  return null;
}

export default App;
