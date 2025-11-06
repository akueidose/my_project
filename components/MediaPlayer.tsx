import React, { useState, useRef, useEffect, useCallback } from 'react';
import PlayerControls from './PlayerControls';
import MediaInfo, { MediaMetadata } from './MediaInfo';
import Equalizer from './Equalizer';

declare global {
    interface Window {
        jsmediatags: any;
        webkitAudioContext: typeof AudioContext;
    }
}

interface MediaPlayerProps {
  fileUrl: string;
  fileType: 'audio' | 'video';
  currentFile: File;
  onTrackEnd: () => void;
  onNext: () => void;
  onPrevious: () => void;
  hasNext: boolean;
  hasPrevious: boolean;
  onAddFiles: (files: FileList) => void;
}

const MusicNoteIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-32 w-32 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 6l12-3" />
    </svg>
);

const BANDS = [60, 230, 910, 3000, 14000]; // Frequencies for the equalizer bands

const MediaPlayer: React.FC<MediaPlayerProps> = ({ fileUrl, fileType, currentFile, onTrackEnd, onNext, onPrevious, hasNext, hasPrevious, onAddFiles }) => {
  const mediaRef = useRef<HTMLVideoElement | HTMLAudioElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<MediaElementAudioSourceNode | null>(null);
  const filtersRef = useRef<BiquadFilterNode[]>([]);

  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [metadata, setMetadata] = useState<MediaMetadata>({});
  
  const [volume, setVolume] = useState(() => {
    const savedVolume = localStorage.getItem('harmonia-player-volume');
    return savedVolume !== null ? parseFloat(savedVolume) : 1;
  });
  const [isMuted, setIsMuted] = useState(false);
  const lastVolumeRef = useRef(volume > 0 ? volume : 1);

  const [isFullScreen, setIsFullScreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [playbackRate, setPlaybackRate] = useState(1);
  
  const [isEqVisible, setIsEqVisible] = useState(false);
  const [eqGains, setEqGains] = useState<number[]>(() => new Array(BANDS.length).fill(0));

  const controlsTimeoutRef = useRef<number | null>(null);
  
  // Equalizer setup
  useEffect(() => {
    if (mediaRef.current && !audioContextRef.current) {
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            const audioCtx = new AudioContext();
            audioContextRef.current = audioCtx;
            
            const source = audioCtx.createMediaElementSource(mediaRef.current);
            sourceNodeRef.current = source;
            
            let lastNode: AudioNode = source;
            
            filtersRef.current = BANDS.map((freq, i) => {
                const filter = audioCtx.createBiquadFilter();
                filter.type = 'peaking';
                filter.frequency.value = freq;
                filter.Q.value = 1;
                filter.gain.value = eqGains[i];
                lastNode.connect(filter);
                lastNode = filter;
                return filter;
            });
            
            lastNode.connect(audioCtx.destination);
        } catch (error) {
            console.error("Failed to initialize Web Audio API for equalizer:", error);
        }
    }
    
    // Cleanup on component unmount
    return () => {
        audioContextRef.current?.close().catch(console.error);
    }
  }, [eqGains]); // Reruns if eqGains length changes, but it doesn't. This is mostly for initial setup.


  useEffect(() => {
    setMetadata({}); // Reset metadata for new file
    if (fileType === 'audio' && window.jsmediatags) {
        window.jsmediatags.read(currentFile, {
            onSuccess: (tag: any) => {
                const { title, artist, album } = tag.tags;
                setMetadata({ title, artist, album });
            },
            onError: (error: any) => {
                console.error('Error reading media tags:', error);
            }
        });
    }
  }, [currentFile, fileType]);

  useEffect(() => {
    if (volume > 0) {
      lastVolumeRef.current = volume;
    }
    localStorage.setItem('harmonia-player-volume', String(volume));
  }, [volume]);
  
  useEffect(() => {
      if (mediaRef.current) {
          mediaRef.current.volume = volume;
          mediaRef.current.muted = isMuted;
      }
  }, [volume, isMuted]);

  const hideControls = useCallback(() => {
    if (isPlaying && fileType === 'video' && !isEqVisible) {
      setShowControls(false);
    }
  }, [isPlaying, fileType, isEqVisible]);

  const resetControlsTimeout = useCallback(() => {
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
    setShowControls(true);
    controlsTimeoutRef.current = window.setTimeout(hideControls, 3000);
  }, [hideControls]);

  useEffect(() => {
    if (fileType === 'video') {
      resetControlsTimeout();
    } else {
        setShowControls(true);
    }

    return () => {
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
    };
  }, [fileType, resetControlsTimeout]);

  const handleMouseMove = () => {
    if (fileType === 'video') {
        resetControlsTimeout();
    }
  };

  const handlePlayPause = useCallback(() => {
    if (mediaRef.current) {
      if (isPlaying) {
        mediaRef.current.pause();
      } else {
        audioContextRef.current?.resume(); // Ensure context is running
        mediaRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  }, [isPlaying]);

  const handleTimeUpdate = () => {
    if (mediaRef.current) {
      setProgress(mediaRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (mediaRef.current) {
      setDuration(mediaRef.current.duration);
       if (fileType === 'video') {
          const videoEl = mediaRef.current as HTMLVideoElement;
          const { videoWidth, videoHeight } = videoEl;
          if(videoWidth > 0 && videoHeight > 0) {
            setMetadata(prev => ({ ...prev, resolution: `${videoWidth}x${videoHeight}` }));
          }
      }
    }
  };

  const handleSeek = (time: number) => {
    if (mediaRef.current) {
      mediaRef.current.currentTime = time;
      setProgress(time);
    }
  };
  
  const handleVolumeChange = (newVolume: number) => {
    setVolume(newVolume);
    if (newVolume > 0 && isMuted) {
        setIsMuted(false);
    } else if (newVolume === 0 && !isMuted) {
        setIsMuted(true);
    }
  };

  const handleMuteToggle = () => {
    if (isMuted) {
      if (volume === 0) {
        setVolume(lastVolumeRef.current);
      }
      setIsMuted(false);
    } else {
      setIsMuted(true);
    }
  };

  const handleFullscreenToggle = useCallback(() => {
    if (!containerRef.current) return;

    if (!isFullScreen) {
      if (containerRef.current.requestFullscreen) {
        containerRef.current.requestFullscreen();
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  }, [isFullScreen]);
  
  const handlePlaybackRateChange = (rate: number) => {
    if (mediaRef.current) {
      mediaRef.current.playbackRate = rate;
      setPlaybackRate(rate);
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
        setIsFullScreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const handleEqGainChange = useCallback((bandIndex: number, gain: number) => {
    if (filtersRef.current[bandIndex]) {
        filtersRef.current[bandIndex].gain.value = gain;
        setEqGains(prev => {
            const newGains = [...prev];
            newGains[bandIndex] = gain;
            return newGains;
        });
    }
  }, []);

  const handleEqReset = useCallback(() => {
    filtersRef.current.forEach(filter => {
        filter.gain.value = 0;
    });
    setEqGains(new Array(BANDS.length).fill(0));
  }, []);


  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className={`relative w-full aspect-video bg-black flex items-center justify-center overflow-hidden ${isFullScreen ? 'fixed inset-0 z-50' : ''}`}
    >
      {fileType === 'video' ? (
        <video
          ref={mediaRef as React.RefObject<HTMLVideoElement>}
          src={fileUrl}
          autoPlay
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onEnded={onTrackEnd}
          onPlay={() => { setIsPlaying(true); resetControlsTimeout()}}
          onPause={() => { setIsPlaying(false); setShowControls(true)}}
          onClick={handlePlayPause}
          className="w-full h-full object-contain"
          crossOrigin="anonymous"
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-gray-900">
            <MusicNoteIcon/>
             <p className="text-center text-lg mt-4 truncate text-gray-300 max-w-full">{metadata.title || currentFile.name}</p>
            <audio
                ref={mediaRef as React.RefObject<HTMLAudioElement>}
                src={fileUrl}
                autoPlay
                onTimeUpdate={handleTimeUpdate}
                onLoadedMetadata={handleLoadedMetadata}
                onEnded={onTrackEnd}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                crossOrigin="anonymous"
            />
        </div>
      )}
      
      <div 
        className={`absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/70 to-transparent transition-opacity duration-300 ${showControls && fileType === 'video' ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        >
        <MediaInfo metadata={metadata} fileName={currentFile.name} />
      </div>

      <div 
        className={`absolute bottom-0 left-0 right-0 transition-opacity duration-300 ${showControls ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        >
        {isEqVisible && (
            <Equalizer 
                bands={BANDS}
                gains={eqGains}
                onGainChange={handleEqGainChange}
                onReset={handleEqReset}
            />
        )}
        <PlayerControls
          isPlaying={isPlaying}
          progress={progress}
          duration={duration}
          volume={volume}
          isMuted={isMuted}
          onPlayPause={handlePlayPause}
          onSeek={handleSeek}
          onVolumeChange={handleVolumeChange}
          onMuteToggle={handleMuteToggle}
          isFullScreen={isFullScreen}
          onFullscreenToggle={handleFullscreenToggle}
          fileType={fileType}
          playbackRate={playbackRate}
          onPlaybackRateChange={handlePlaybackRateChange}
          onNext={onNext}
          onPrevious={onPrevious}
          hasNext={hasNext}
          hasPrevious={hasPrevious}
          onAddFiles={onAddFiles}
          isEqVisible={isEqVisible}
          onToggleEq={() => setIsEqVisible(v => !v)}
        />
      </div>
    </div>
  );
};

export default MediaPlayer;