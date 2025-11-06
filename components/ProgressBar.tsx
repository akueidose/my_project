
import React from 'react';

interface ProgressBarProps {
  progress: number;
  duration: number;
  onSeek: (time: number) => void;
}

const ProgressBar: React.FC<ProgressBarProps> = ({ progress, duration, onSeek }) => {
  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const bar = e.currentTarget;
    const rect = bar.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const width = bar.offsetWidth;
    const seekRatio = clickX / width;
    const seekTime = duration * seekRatio;
    onSeek(seekTime);
  };

  const progressPercentage = duration > 0 ? (progress / duration) * 100 : 0;

  return (
    <div 
      className="w-full bg-gray-500/50 h-2 rounded-full cursor-pointer group"
      onClick={handleSeek}
    >
      <div 
        className="bg-indigo-500 h-2 rounded-full relative"
        style={{ width: `${progressPercentage}%` }}
      >
        <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-4 h-4 bg-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
      </div>
    </div>
  );
};

export default ProgressBar;
