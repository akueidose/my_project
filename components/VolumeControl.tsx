
import React from 'react';
import { VolumeHighIcon } from './icons/VolumeHighIcon';
import { VolumeMuteIcon } from './icons/VolumeMuteIcon';

interface VolumeControlProps {
  volume: number;
  isMuted: boolean;
  onVolumeChange: (volume: number) => void;
  onMuteToggle: () => void;
}

const VolumeControl: React.FC<VolumeControlProps> = ({ volume, isMuted, onVolumeChange, onMuteToggle }) => {
  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onVolumeChange(parseFloat(e.target.value));
  };
  
  const currentVolume = isMuted ? 0 : volume;

  return (
    <div className="flex items-center gap-2 group">
      <button onClick={onMuteToggle} className="text-white hover:text-gray-300 transition-colors">
        {currentVolume > 0 ? <VolumeHighIcon /> : <VolumeMuteIcon />}
      </button>
      <div className="w-0 group-hover:w-24 transition-all duration-300 overflow-hidden">
        <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={currentVolume}
            onChange={handleVolumeChange}
            className="w-full h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-indigo-500"
        />
      </div>
    </div>
  );
};

export default VolumeControl;
