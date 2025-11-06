import React, { useState, useRef } from 'react';
import ProgressBar from './ProgressBar';
import VolumeControl from './VolumeControl';
import { PlayIcon } from './icons/PlayIcon';
import { PauseIcon } from './icons/PauseIcon';
import { FullscreenIcon } from './icons/FullscreenIcon';
import { ExitFullscreenIcon } from './icons/ExitFullscreenIcon';
import { NextIcon } from './icons/NextIcon';
import { PreviousIcon } from './icons/PreviousIcon';
import { AddIcon } from './icons/AddIcon';
import { EqIcon } from './icons/EqIcon';
import { formatTime } from '../utils/formatTime';

interface PlayerControlsProps {
  isPlaying: boolean;
  progress: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  isFullScreen: boolean;
  fileType: 'audio' | 'video';
  playbackRate: number;
  onPlayPause: () => void;
  onSeek: (time: number) => void;
  onVolumeChange: (volume: number) => void;
  onMuteToggle: () => void;
  onFullscreenToggle: () => void;
  onPlaybackRateChange: (rate: number) => void;
  onNext: () => void;
  onPrevious: () => void;
  hasNext: boolean;
  hasPrevious: boolean;
  onAddFiles: (files: FileList) => void;
  isEqVisible: boolean;
  onToggleEq: () => void;
}

const PlayerControls: React.FC<PlayerControlsProps> = ({
  isPlaying, progress, duration, volume, isMuted, isFullScreen, fileType, playbackRate,
  onPlayPause, onSeek, onVolumeChange, onMuteToggle, onFullscreenToggle, onPlaybackRateChange,
  onNext, onPrevious, hasNext, hasPrevious, onAddFiles, isEqVisible, onToggleEq
}) => {
  const [isSpeedMenuOpen, setIsSpeedMenuOpen] = useState(false);
  const speedOptions = [2, 1.5, 1, 0.5];
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAddClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files.length > 0) {
          onAddFiles(e.target.files);
          e.target.value = '';
      }
  };

  return (
    <div
      className="p-4 bg-gradient-to-t from-black/70 to-transparent"
      onClick={(e) => e.stopPropagation()}
    >
      <ProgressBar progress={progress} duration={duration} onSeek={onSeek} />

      <div className="flex items-center justify-between mt-2">
        {/* Left Controls */}
        <div className="flex items-center gap-2 sm:gap-4 w-1/3">
          <VolumeControl
            volume={volume}
            isMuted={isMuted}
            onVolumeChange={onVolumeChange}
            onMuteToggle={onMuteToggle}
          />
          <div className="text-xs font-mono text-gray-300 hidden sm:block">
            {formatTime(progress)} / {formatTime(duration)}
          </div>
        </div>

        {/* Center Controls */}
        <div className="flex items-center justify-center gap-4 w-1/3">
            <button onClick={onPrevious} disabled={!hasPrevious} className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
              <PreviousIcon />
            </button>
            <button onClick={onPlayPause} className="p-3 rounded-full bg-indigo-500 hover:bg-indigo-600 transition-colors transform active:scale-95 text-white shadow-lg">
              {isPlaying ? <PauseIcon /> : <PlayIcon />}
            </button>
            <button onClick={onNext} disabled={!hasNext} className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
              <NextIcon />
            </button>
        </div>


        {/* Right Controls */}
        <div className="flex items-center justify-end gap-2 sm:gap-4 w-1/3">
            <button onClick={onToggleEq} className={`text-white hover:text-indigo-400 transition-colors ${isEqVisible ? 'text-indigo-400' : ''}`} title="Equalizer">
              <EqIcon />
            </button>
            
            <div 
              className="relative"
              onMouseEnter={() => setIsSpeedMenuOpen(true)}
              onMouseLeave={() => setIsSpeedMenuOpen(false)}
            >
              <button
                  className="text-white text-sm font-semibold w-12 h-8 flex items-center justify-center rounded-md hover:bg-white/20 transition-colors"
                  title="Playback speed"
              >
                  {playbackRate}x
              </button>
              {isSpeedMenuOpen && (
                  <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-black/80 backdrop-blur-sm rounded-md py-1 shadow-lg ring-1 ring-white/10 w-24">
                      {speedOptions.map((speed) => (
                          <button
                              key={speed}
                              onClick={() => {
                                  onPlaybackRateChange(speed);
                                  setIsSpeedMenuOpen(false);
                              }}
                              className={`block w-full text-center px-4 py-1.5 text-sm transition-colors ${playbackRate === speed ? 'text-indigo-400 font-bold' : 'text-white hover:bg-white/10'}`}
                          >
                              {speed === 1 ? 'Normal' : `${speed}x`}
                          </button>
                      ))}
                  </div>
              )}
            </div>
            
            <button onClick={handleAddClick} className="text-white hover:text-gray-300 transition-colors" title="Add files">
              <AddIcon />
            </button>
            <input type="file" ref={fileInputRef} onChange={handleFileChange} multiple className="hidden" accept="audio/*,video/*" />

            {fileType === 'video' && (
                <button onClick={onFullscreenToggle} className="text-white hover:text-gray-300 transition-colors" title={isFullScreen ? "Exit Fullscreen" : "Enter Fullscreen"}>
                    {isFullScreen ? <ExitFullscreenIcon /> : <FullscreenIcon />}
                </button>
            )}
        </div>
      </div>
    </div>
  );
};

export default PlayerControls;