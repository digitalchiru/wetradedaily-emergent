/**
 * Learning Hub Page
 * Comprehensive trading education platform with modules and videos
 */

import { useState, useEffect, useRef, useCallback } from "react";
import { 
  Play, Pause, X, Search, BookOpen, Clock, ChevronRight, Check, 
  Lock, PlayCircle, Volume2, VolumeX, Maximize, Minimize,
  ArrowUp, Filter, Menu, GraduationCap, Award, BarChart3, ChevronDown
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import TickerBar from "@/components/trade-room/TickerBar";
import { AppSidebar } from "@/components/shared/AppSidebar";

// ─── Types ───────────────────────────────────────────────────────────────────

interface Video {
  id: string;
  title: string;
  duration: string;
  durationSeconds: number;
  thumbnail: string;
  videoUrl: string;
  watched: boolean;
  progress: number;
}

interface Module {
  id: string;
  title: string;
  description: string;
  lessonCount: number;
  totalDuration: string;
  progress: number;
  videos: Video[];
  locked?: boolean;
}

// ─── Mock Data ───────────────────────────────────────────────────────────────

const MODULES_DATA: Module[] = [
  {
    id: "mod-1",
    title: "Market Structure Foundations",
    description: "Learn the basics of market structure and price action",
    lessonCount: 5,
    totalDuration: "24 min",
    progress: 100,
    videos: [
      { id: "v1-1", title: "Introduction to Market Structure", duration: "4:32", durationSeconds: 272, thumbnail: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=400&h=225&fit=crop", videoUrl: "", watched: true, progress: 100 },
      { id: "v1-2", title: "Higher Highs & Lower Lows", duration: "5:18", durationSeconds: 318, thumbnail: "https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?w=400&h=225&fit=crop", videoUrl: "", watched: true, progress: 100 },
      { id: "v1-3", title: "Trend Identification", duration: "4:45", durationSeconds: 285, thumbnail: "https://images.unsplash.com/photo-1642790106117-e829e14a795f?w=400&h=225&fit=crop", videoUrl: "", watched: true, progress: 100 },
      { id: "v1-4", title: "Support & Resistance Zones", duration: "5:02", durationSeconds: 302, thumbnail: "https://images.unsplash.com/photo-1535320903710-d993d3d77d29?w=400&h=225&fit=crop", videoUrl: "", watched: true, progress: 100 },
      { id: "v1-5", title: "Market Structure Quiz", duration: "4:23", durationSeconds: 263, thumbnail: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&h=225&fit=crop", videoUrl: "", watched: true, progress: 100 },
    ]
  },
  {
    id: "mod-2",
    title: "Break of Structure & MSS",
    description: "Master BOS and Market Structure Shift patterns",
    lessonCount: 6,
    totalDuration: "32 min",
    progress: 66,
    videos: [
      { id: "v2-1", title: "What is Break of Structure?", duration: "5:15", durationSeconds: 315, thumbnail: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&h=225&fit=crop", videoUrl: "", watched: true, progress: 100 },
      { id: "v2-2", title: "BOS in Uptrends", duration: "6:08", durationSeconds: 368, thumbnail: "https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?w=400&h=225&fit=crop", videoUrl: "", watched: true, progress: 100 },
      { id: "v2-3", title: "BOS in Downtrends", duration: "5:42", durationSeconds: 342, thumbnail: "https://images.unsplash.com/photo-1526628953301-3e589a6a8b74?w=400&h=225&fit=crop", videoUrl: "", watched: true, progress: 100 },
      { id: "v2-4", title: "Market Structure Shift (MSS)", duration: "4:55", durationSeconds: 295, thumbnail: "https://images.unsplash.com/photo-1559526324-593bc073d938?w=400&h=225&fit=crop", videoUrl: "", watched: true, progress: 100 },
      { id: "v2-5", title: "CHoCH vs BOS", duration: "5:30", durationSeconds: 330, thumbnail: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=400&h=225&fit=crop", videoUrl: "", watched: false, progress: 45 },
      { id: "v2-6", title: "Real Chart Examples", duration: "4:30", durationSeconds: 270, thumbnail: "https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?w=400&h=225&fit=crop", videoUrl: "", watched: false, progress: 0 },
    ]
  },
  {
    id: "mod-3",
    title: "Liquidity Concepts",
    description: "Understand institutional liquidity zones and sweeps",
    lessonCount: 7,
    totalDuration: "28 min",
    progress: 28,
    videos: [
      { id: "v3-1", title: "What is Liquidity?", duration: "4:32", durationSeconds: 272, thumbnail: "https://images.unsplash.com/photo-1642790106117-e829e14a795f?w=400&h=225&fit=crop", videoUrl: "", watched: true, progress: 100 },
      { id: "v3-2", title: "Buy-Side Liquidity", duration: "6:18", durationSeconds: 378, thumbnail: "https://images.unsplash.com/photo-1535320903710-d993d3d77d29?w=400&h=225&fit=crop", videoUrl: "", watched: true, progress: 100 },
      { id: "v3-3", title: "Sell-Side Liquidity", duration: "8:24", durationSeconds: 504, thumbnail: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&h=225&fit=crop", videoUrl: "", watched: false, progress: 30 },
      { id: "v3-4", title: "Liquidity Sweeps", duration: "5:47", durationSeconds: 347, thumbnail: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&h=225&fit=crop", videoUrl: "", watched: false, progress: 0 },
      { id: "v3-5", title: "Inducement Zones", duration: "11:10", durationSeconds: 670, thumbnail: "https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?w=400&h=225&fit=crop", videoUrl: "", watched: false, progress: 0 },
      { id: "v3-6", title: "Stop Hunts Explained", duration: "7:33", durationSeconds: 453, thumbnail: "https://images.unsplash.com/photo-1526628953301-3e589a6a8b74?w=400&h=225&fit=crop", videoUrl: "", watched: false, progress: 0 },
      { id: "v3-7", title: "Liquidity & SMC Flow", duration: "9:45", durationSeconds: 585, thumbnail: "https://images.unsplash.com/photo-1559526324-593bc073d938?w=400&h=225&fit=crop", videoUrl: "", watched: false, progress: 0 },
    ]
  },
  {
    id: "mod-4",
    title: "Order Blocks Explained",
    description: "Identify and trade institutional order blocks",
    lessonCount: 8,
    totalDuration: "35 min",
    progress: 0,
    videos: [
      { id: "v4-1", title: "What is an Order Block?", duration: "4:15", durationSeconds: 255, thumbnail: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=400&h=225&fit=crop", videoUrl: "", watched: false, progress: 0 },
      { id: "v4-2", title: "Bullish Order Blocks", duration: "5:30", durationSeconds: 330, thumbnail: "https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?w=400&h=225&fit=crop", videoUrl: "", watched: false, progress: 0 },
      { id: "v4-3", title: "Bearish Order Blocks", duration: "5:20", durationSeconds: 320, thumbnail: "https://images.unsplash.com/photo-1642790106117-e829e14a795f?w=400&h=225&fit=crop", videoUrl: "", watched: false, progress: 0 },
      { id: "v4-4", title: "Order Block Refinement", duration: "4:45", durationSeconds: 285, thumbnail: "https://images.unsplash.com/photo-1535320903710-d993d3d77d29?w=400&h=225&fit=crop", videoUrl: "", watched: false, progress: 0 },
      { id: "v4-5", title: "Mitigation Blocks", duration: "3:50", durationSeconds: 230, thumbnail: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&h=225&fit=crop", videoUrl: "", watched: false, progress: 0 },
      { id: "v4-6", title: "Breaker Blocks", duration: "4:10", durationSeconds: 250, thumbnail: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&h=225&fit=crop", videoUrl: "", watched: false, progress: 0 },
      { id: "v4-7", title: "OB + FVG Confluence", duration: "3:40", durationSeconds: 220, thumbnail: "https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?w=400&h=225&fit=crop", videoUrl: "", watched: false, progress: 0 },
      { id: "v4-8", title: "Live OB Examples", duration: "3:30", durationSeconds: 210, thumbnail: "https://images.unsplash.com/photo-1526628953301-3e589a6a8b74?w=400&h=225&fit=crop", videoUrl: "", watched: false, progress: 0 },
    ]
  },
  {
    id: "mod-5",
    title: "Fair Value Gaps",
    description: "Master imbalances and FVG trading strategies",
    lessonCount: 4,
    totalDuration: "22 min",
    progress: 0,
    videos: [
      { id: "v5-1", title: "Understanding FVGs", duration: "5:30", durationSeconds: 330, thumbnail: "https://images.unsplash.com/photo-1559526324-593bc073d938?w=400&h=225&fit=crop", videoUrl: "", watched: false, progress: 0 },
      { id: "v5-2", title: "Bullish FVGs", duration: "5:45", durationSeconds: 345, thumbnail: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=400&h=225&fit=crop", videoUrl: "", watched: false, progress: 0 },
      { id: "v5-3", title: "Bearish FVGs", duration: "5:20", durationSeconds: 320, thumbnail: "https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?w=400&h=225&fit=crop", videoUrl: "", watched: false, progress: 0 },
      { id: "v5-4", title: "FVG Fill Strategies", duration: "5:25", durationSeconds: 325, thumbnail: "https://images.unsplash.com/photo-1642790106117-e829e14a795f?w=400&h=225&fit=crop", videoUrl: "", watched: false, progress: 0 },
    ]
  },
  {
    id: "mod-6",
    title: "Premium & Discount Theory",
    description: "Learn optimal entry zones using equilibrium",
    lessonCount: 3,
    totalDuration: "18 min",
    progress: 0,
    locked: true,
    videos: [
      { id: "v6-1", title: "Equilibrium Concept", duration: "6:00", durationSeconds: 360, thumbnail: "https://images.unsplash.com/photo-1535320903710-d993d3d77d29?w=400&h=225&fit=crop", videoUrl: "", watched: false, progress: 0 },
      { id: "v6-2", title: "Premium Zones", duration: "6:00", durationSeconds: 360, thumbnail: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&h=225&fit=crop", videoUrl: "", watched: false, progress: 0 },
      { id: "v6-3", title: "Discount Zones", duration: "6:00", durationSeconds: 360, thumbnail: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&h=225&fit=crop", videoUrl: "", watched: false, progress: 0 },
    ]
  },
];

// ─── Video Player Modal ──────────────────────────────────────────────────────

interface VideoPlayerProps {
  video: Video | null;
  isOpen: boolean;
  onClose: () => void;
  onProgress: (videoId: string, progress: number) => void;
}

const VideoPlayer = ({ video, isOpen, onClose, onProgress }: VideoPlayerProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && video) {
      // Auto-play when opened
      setIsPlaying(true);
      setProgress(video.progress);
    } else {
      setIsPlaying(false);
    }
  }, [isOpen, video]);

  useEffect(() => {
    // Handle escape key
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  const togglePlay = () => setIsPlaying(!isPlaying);
  const toggleMute = () => setIsMuted(!isMuted);
  
  const toggleFullscreen = async () => {
    if (!containerRef.current) return;
    
    if (!document.fullscreenElement) {
      await containerRef.current.requestFullscreen();
      setIsFullscreen(true);
    } else {
      await document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const newProgress = (clickX / rect.width) * 100;
    setProgress(newProgress);
    if (video) {
      onProgress(video.id, newProgress);
    }
  };

  // Simulate progress for demo
  useEffect(() => {
    if (isPlaying && video) {
      const interval = setInterval(() => {
        setProgress(prev => {
          const newProgress = Math.min(prev + 0.5, 100);
          // Schedule callback to avoid React warning about updating parent during render
          setTimeout(() => onProgress(video.id, newProgress), 0);
          return newProgress;
        });
        setCurrentTime(prev => prev + 0.5);
      }, 500);
      return () => clearInterval(interval);
    }
  }, [isPlaying, video, onProgress]);

  if (!isOpen || !video) return null;

  return (
    <div 
      className="fixed inset-0 z-50 bg-black flex items-center justify-center"
      ref={containerRef}
    >
      {/* Video Background (placeholder) */}
      <div className="absolute inset-0 flex items-center justify-center">
        <img 
          src={video.thumbnail} 
          alt={video.title}
          className="w-full h-full object-cover opacity-30 blur-sm"
        />
      </div>

      {/* Video Content */}
      <div className="relative w-full h-full flex flex-col">
        {/* Top Bar */}
        <div className="absolute top-0 left-0 right-0 z-10 bg-gradient-to-b from-black/80 to-transparent p-4 sm:p-6">
          <div className="flex items-center justify-between">
            <div className="flex-1 min-w-0 pr-4">
              <h2 className="text-lg sm:text-xl font-semibold text-white truncate">{video.title}</h2>
              <p className="text-sm text-white/60">{video.duration}</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
              aria-label="Close video"
            >
              <X className="w-6 h-6 text-white" />
            </button>
          </div>
        </div>

        {/* Center Play Button */}
        <div className="flex-1 flex items-center justify-center">
          <button
            onClick={togglePlay}
            className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-primary/90 hover:bg-primary flex items-center justify-center transition-all transform hover:scale-105 shadow-[0_0_40px_hsl(145_100%_39%/0.4)]"
            aria-label={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? (
              <Pause className="w-10 h-10 sm:w-12 sm:h-12 text-primary-foreground" />
            ) : (
              <Play className="w-10 h-10 sm:w-12 sm:h-12 text-primary-foreground ml-1" />
            )}
          </button>
        </div>

        {/* Bottom Controls */}
        <div className="absolute bottom-0 left-0 right-0 z-10 bg-gradient-to-t from-black/80 to-transparent p-4 sm:p-6">
          {/* Progress Bar */}
          <div 
            className="h-1.5 sm:h-2 bg-white/20 rounded-full cursor-pointer mb-4 group"
            onClick={handleProgressClick}
          >
            <div 
              className="h-full bg-primary rounded-full relative transition-all"
              style={{ width: `${progress}%` }}
            >
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 sm:w-4 sm:h-4 bg-primary rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg" />
            </div>
          </div>

          {/* Controls Row */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 sm:gap-4">
              <button
                onClick={togglePlay}
                className="p-2 rounded-lg hover:bg-white/10 transition-colors"
              >
                {isPlaying ? (
                  <Pause className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                ) : (
                  <Play className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                )}
              </button>
              <button
                onClick={toggleMute}
                className="p-2 rounded-lg hover:bg-white/10 transition-colors"
              >
                {isMuted ? (
                  <VolumeX className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                ) : (
                  <Volume2 className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                )}
              </button>
              <span className="text-sm text-white/80 font-mono">
                {formatTime((progress / 100) * video.durationSeconds)} / {video.duration}
              </span>
            </div>
            <button
              onClick={toggleFullscreen}
              className="p-2 rounded-lg hover:bg-white/10 transition-colors"
            >
              {isFullscreen ? (
                <Minimize className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              ) : (
                <Maximize className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Video Card ──────────────────────────────────────────────────────────────

interface VideoCardProps {
  video: Video;
  index: number;
  onClick: () => void;
  isLocked?: boolean;
}

const VideoCard = ({ video, index, onClick, isLocked }: VideoCardProps) => {
  const [imageLoaded, setImageLoaded] = useState(false);

  return (
    <div
      onClick={isLocked ? undefined : onClick}
      className={cn(
        "group relative rounded-xl overflow-hidden bg-card border border-border/50 transition-all duration-300",
        isLocked 
          ? "opacity-60 cursor-not-allowed" 
          : "cursor-pointer hover:border-primary/40 hover:shadow-[0_0_20px_hsl(145_100%_39%/0.1)] hover:-translate-y-1"
      )}
      data-testid={`video-card-${video.id}`}
    >
      {/* Thumbnail */}
      <div className="relative aspect-video bg-muted overflow-hidden">
        {!imageLoaded && (
          <div className="absolute inset-0 bg-muted animate-pulse" />
        )}
        <img
          src={video.thumbnail}
          alt={video.title}
          className={cn(
            "w-full h-full object-cover transition-all duration-500",
            imageLoaded ? "opacity-100" : "opacity-0",
            !isLocked && "group-hover:scale-105"
          )}
          loading="lazy"
          onLoad={() => setImageLoaded(true)}
        />
        
        {/* Overlay */}
        <div className={cn(
          "absolute inset-0 bg-black/40 transition-opacity",
          isLocked ? "opacity-100" : "opacity-0 group-hover:opacity-100"
        )}>
          <div className="absolute inset-0 flex items-center justify-center">
            {isLocked ? (
              <div className="w-12 h-12 rounded-full bg-muted/80 flex items-center justify-center">
                <Lock className="w-6 h-6 text-muted-foreground" />
              </div>
            ) : (
              <div className="w-14 h-14 rounded-full bg-primary/90 flex items-center justify-center transform scale-90 group-hover:scale-100 transition-transform shadow-lg">
                <Play className="w-7 h-7 text-primary-foreground ml-0.5" />
              </div>
            )}
          </div>
        </div>

        {/* Duration Badge */}
        <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-black/70 text-white text-xs font-mono">
          {video.duration}
        </div>

        {/* Watched Badge */}
        {video.watched && (
          <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-primary flex items-center justify-center">
            <Check className="w-4 h-4 text-primary-foreground" />
          </div>
        )}

        {/* Progress Bar */}
        {video.progress > 0 && video.progress < 100 && (
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/50">
            <div 
              className="h-full bg-primary"
              style={{ width: `${video.progress}%` }}
            />
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-3">
        <h4 className={cn(
          "text-sm font-medium line-clamp-2 transition-colors",
          isLocked ? "text-muted-foreground" : "group-hover:text-primary"
        )}>
          {video.title}
        </h4>
        <div className="flex items-center gap-2 mt-1.5">
          <span className="text-xs text-muted-foreground">Lesson {index + 1}</span>
          {video.watched && (
            <span className="text-[10px] text-primary bg-primary/10 px-1.5 py-0.5 rounded">Completed</span>
          )}
        </div>
      </div>
    </div>
  );
};

// ─── Module Section ──────────────────────────────────────────────────────────

interface ModuleSectionProps {
  module: Module;
  isExpanded: boolean;
  onToggle: () => void;
  onVideoClick: (video: Video) => void;
}

const ModuleSection = ({ module, isExpanded, onToggle, onVideoClick }: ModuleSectionProps) => {
  const completedCount = module.videos.filter(v => v.watched).length;
  
  return (
    <div className="glass-card rounded-xl overflow-hidden">
      {/* Module Header */}
      <button
        onClick={onToggle}
        className="w-full p-4 sm:p-5 flex items-center gap-4 hover:bg-muted/20 transition-colors"
        data-testid={`module-header-${module.id}`}
      >
        {/* Icon */}
        <div className={cn(
          "w-12 h-12 sm:w-14 sm:h-14 rounded-xl flex items-center justify-center shrink-0",
          module.locked 
            ? "bg-muted/50" 
            : module.progress === 100 
              ? "bg-primary/20" 
              : "bg-muted/30"
        )}>
          {module.locked ? (
            <Lock className="w-6 h-6 text-muted-foreground" />
          ) : module.progress === 100 ? (
            <Check className="w-6 h-6 text-primary" />
          ) : (
            <BookOpen className="w-6 h-6 text-muted-foreground" />
          )}
        </div>

        {/* Info */}
        <div className="flex-1 text-left min-w-0">
          <h3 className={cn(
            "text-base sm:text-lg font-semibold truncate",
            module.locked ? "text-muted-foreground" : "text-foreground"
          )}>
            {module.title}
          </h3>
          <p className="text-sm text-muted-foreground flex items-center gap-2 mt-0.5">
            <span>{module.lessonCount} lessons</span>
            <span>·</span>
            <span>{module.totalDuration}</span>
            {!module.locked && module.progress > 0 && (
              <>
                <span>·</span>
                <span className="text-primary">{module.progress}%</span>
              </>
            )}
          </p>
        </div>

        {/* Progress Circle & Arrow */}
        <div className="flex items-center gap-3">
          {!module.locked && (
            <div className="hidden sm:block relative w-10 h-10">
              <svg className="w-10 h-10 -rotate-90">
                <circle cx="20" cy="20" r="18" fill="none" strokeWidth="3" className="stroke-muted/30" />
                <circle 
                  cx="20" cy="20" r="18" fill="none" strokeWidth="3" 
                  className="stroke-primary"
                  strokeDasharray={`${(module.progress / 100) * 113} 113`}
                  strokeLinecap="round"
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-[10px] font-semibold">
                {completedCount}/{module.lessonCount}
              </span>
            </div>
          )}
          <ChevronDown className={cn(
            "w-5 h-5 text-muted-foreground transition-transform",
            isExpanded && "rotate-180"
          )} />
        </div>
      </button>

      {/* Videos Grid */}
      {isExpanded && (
        <div className="px-4 sm:px-5 pb-5 pt-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {module.videos.map((video, idx) => (
              <VideoCard
                key={video.id}
                video={video}
                index={idx}
                onClick={() => onVideoClick(video)}
                isLocked={module.locked}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// ─── Main Component ──────────────────────────────────────────────────────────

const LearningHubPage = () => {
  const [showSidebar, setShowSidebar] = useState(false);
  const [modules, setModules] = useState<Module[]>(MODULES_DATA);
  const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set(["mod-3"])); // Default expand current module
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  const [showVideoPlayer, setShowVideoPlayer] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);

  // Calculate overall progress
  const totalVideos = modules.reduce((acc, m) => acc + m.videos.length, 0);
  const watchedVideos = modules.reduce((acc, m) => acc + m.videos.filter(v => v.watched).length, 0);
  const overallProgress = Math.round((watchedVideos / totalVideos) * 100);

  // Handle scroll for back-to-top button
  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleModule = (moduleId: string) => {
    setExpandedModules(prev => {
      const next = new Set(prev);
      if (next.has(moduleId)) {
        next.delete(moduleId);
      } else {
        next.add(moduleId);
      }
      return next;
    });
  };

  const handleVideoClick = (video: Video) => {
    setSelectedVideo(video);
    setShowVideoPlayer(true);
  };

  const handleVideoProgress = useCallback((videoId: string, progress: number) => {
    setModules(prev => prev.map(module => ({
      ...module,
      videos: module.videos.map(v => {
        if (v.id === videoId) {
          const watched = progress >= 95;
          return { ...v, progress, watched };
        }
        return v;
      }),
      progress: Math.round(
        (module.videos.filter(v => v.id === videoId ? progress >= 95 : v.watched).length / module.videos.length) * 100
      )
    })));
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Filter modules based on search
  const filteredModules = modules.map(module => ({
    ...module,
    videos: module.videos.filter(v => 
      v.title.toLowerCase().includes(searchQuery.toLowerCase())
    )
  })).filter(module => 
    module.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    module.videos.length > 0
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Sidebar */}
      <AppSidebar isOpen={showSidebar} onClose={() => setShowSidebar(false)} />

      {/* Ticker Bar */}
      <TickerBar />

      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-border/50 bg-card/80 backdrop-blur-xl">
        <div className="container px-4 py-3 sm:py-4">
          <div className="flex items-center gap-3">
            {/* Menu Button */}
            <button
              onClick={() => setShowSidebar(true)}
              className="p-2 -ml-2 rounded-lg hover:bg-muted/50 transition-colors"
              data-testid="sidebar-toggle"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Logo & Title */}
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-primary/15 border border-primary/20 flex items-center justify-center shrink-0">
                <GraduationCap className="w-5 h-5 text-primary" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg sm:text-xl font-bold truncate">Learning Hub</h1>
                <p className="text-xs sm:text-sm text-muted-foreground truncate hidden sm:block">
                  Master Smart Money Concepts
                </p>
              </div>
            </div>

            {/* Progress Badge */}
            <div className="hidden md:flex items-center gap-3 bg-muted/30 rounded-xl px-4 py-2 border border-border/50">
              <div className="relative w-10 h-10">
                <svg className="w-10 h-10 -rotate-90">
                  <circle cx="20" cy="20" r="18" fill="none" strokeWidth="3" className="stroke-muted/30" />
                  <circle 
                    cx="20" cy="20" r="18" fill="none" strokeWidth="3" 
                    className="stroke-primary"
                    strokeDasharray={`${(overallProgress / 100) * 113} 113`}
                    strokeLinecap="round"
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-primary">
                  {overallProgress}%
                </span>
              </div>
              <div>
                <p className="text-sm font-medium">Course Progress</p>
                <p className="text-xs text-muted-foreground">{watchedVideos}/{totalVideos} videos</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container px-4 py-6 sm:py-8">
        {/* Hero Section */}
        <div className="mb-8">
          <div className="glass-card rounded-2xl p-6 sm:p-8 relative overflow-hidden">
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-5">
              <div 
                className="absolute inset-0"
                style={{
                  backgroundImage: `
                    linear-gradient(rgba(34, 197, 94, 0.5) 1px, transparent 1px),
                    linear-gradient(90deg, rgba(34, 197, 94, 0.5) 1px, transparent 1px)
                  `,
                  backgroundSize: '40px 40px',
                }}
              />
            </div>

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div className="max-w-xl">
                <h2 className="text-2xl sm:text-3xl font-bold mb-2">
                  Master <span className="text-primary">Smart Money Concepts</span>
                </h2>
                <p className="text-muted-foreground text-sm sm:text-base leading-relaxed">
                  Browse modules and learning videos designed to help traders grow. 
                  From market structure basics to advanced liquidity concepts.
                </p>
              </div>

              {/* Stats */}
              <div className="flex items-center gap-4 sm:gap-6">
                <div className="text-center">
                  <p className="text-2xl sm:text-3xl font-bold text-primary">{modules.length}</p>
                  <p className="text-xs sm:text-sm text-muted-foreground">Modules</p>
                </div>
                <div className="w-px h-10 bg-border" />
                <div className="text-center">
                  <p className="text-2xl sm:text-3xl font-bold">{totalVideos}</p>
                  <p className="text-xs sm:text-sm text-muted-foreground">Videos</p>
                </div>
                <div className="w-px h-10 bg-border" />
                <div className="text-center">
                  <p className="text-2xl sm:text-3xl font-bold text-primary">{overallProgress}%</p>
                  <p className="text-xs sm:text-sm text-muted-foreground">Complete</p>
                </div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mt-6 relative z-10">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Your Progress</span>
                <span className="text-sm text-muted-foreground">{watchedVideos} of {totalVideos} videos watched</span>
              </div>
              <Progress value={overallProgress} className="h-2" />
            </div>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="mb-6 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="Search videos or modules..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-11 bg-card border-border/50"
              data-testid="search-input"
            />
          </div>
          <Button variant="outline" className="gap-2 h-11">
            <Filter className="w-4 h-4" />
            <span className="hidden sm:inline">Filter</span>
          </Button>
        </div>

        {/* Modules List */}
        <div className="space-y-4">
          {filteredModules.map((module) => (
            <ModuleSection
              key={module.id}
              module={module}
              isExpanded={expandedModules.has(module.id)}
              onToggle={() => toggleModule(module.id)}
              onVideoClick={handleVideoClick}
            />
          ))}
        </div>

        {/* Empty State */}
        {filteredModules.length === 0 && (
          <div className="glass-card rounded-xl p-10 text-center">
            <Search className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-semibold mb-2">No Results Found</h3>
            <p className="text-sm text-muted-foreground">
              Try searching with different keywords.
            </p>
          </div>
        )}
      </main>

      {/* Back to Top Button */}
      {showBackToTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-6 right-6 w-12 h-12 rounded-full bg-primary shadow-[0_0_20px_hsl(145_100%_39%/0.3)] flex items-center justify-center z-40 transition-transform hover:scale-110"
          data-testid="back-to-top"
          aria-label="Back to top"
        >
          <ArrowUp className="w-5 h-5 text-primary-foreground" />
        </button>
      )}

      {/* Video Player Modal */}
      <VideoPlayer
        video={selectedVideo}
        isOpen={showVideoPlayer}
        onClose={() => setShowVideoPlayer(false)}
        onProgress={handleVideoProgress}
      />
    </div>
  );
};

export default LearningHubPage;
