import React from 'react';

export interface MediaMetadata {
  title?: string;
  artist?: string;
  album?: string;
  resolution?: string;
}

interface MediaInfoProps {
  metadata: MediaMetadata;
  fileName: string;
}

const MediaInfo: React.FC<MediaInfoProps> = ({ metadata, fileName }) => {
  const displayTitle = metadata.title || fileName;
  const subtextParts = [
      metadata.artist,
      metadata.album,
      metadata.resolution,
  ].filter(Boolean); // Filter out any undefined/empty values

  return (
    <div>
      <h2 className="text-white text-lg font-bold truncate" title={displayTitle}>
        {displayTitle}
      </h2>
      {subtextParts.length > 0 && (
         <p className="text-gray-300 text-sm truncate">
            {subtextParts.join(' • ')}
         </p>
      )}
    </div>
  );
};

export default MediaInfo;
