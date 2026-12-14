import React from 'react';
import {
  Compass,
  Film,
  FolderOpen,
  Gamepad2,
  Globe,
  Image as ImageIcon,
  Layers,
  Music,
  Play,
  Radio,
  Sparkles,
  Tv,
  Video,
} from 'lucide-react';
import type { TvApp } from '../core/types';

interface AppIconProps {
  iconKey: TvApp['iconKey'];
  className?: string;
}

export const AppIcon: React.FC<AppIconProps> = ({ iconKey, className = 'w-8 h-8 text-white' }) => {
  switch (iconKey) {
    case 'cinema':
      return <Film className={className} strokeWidth={1.75} />;
    case 'video':
      return <Video className={className} strokeWidth={1.75} />;
    case 'music':
      return <Music className={className} strokeWidth={1.75} />;
    case 'stream':
      return <Layers className={className} strokeWidth={1.75} />;
    case 'player':
      return <Play className={className} strokeWidth={1.75} />;
    case 'gallery':
      return <ImageIcon className={className} strokeWidth={1.75} />;
    case 'browser':
      return <Compass className={className} strokeWidth={1.75} />;
    case 'gamepad':
      return <Gamepad2 className={className} strokeWidth={1.75} />;
    case 'radio':
      return <Radio className={className} strokeWidth={1.75} />;
    case 'folder':
      return <FolderOpen className={className} strokeWidth={1.75} />;
    case 'tv':
      return <Tv className={className} strokeWidth={1.75} />;
    case 'sparkles':
      return <Sparkles className={className} strokeWidth={1.75} />;
    case 'globe':
    default:
      return <Globe className={className} strokeWidth={1.75} />;
  }
};
