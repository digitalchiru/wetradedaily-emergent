import { useState } from "react";
import {
  CheckCircle2, Circle, Play, BookOpen, FileText, HelpCircle,
  ChevronRight, Award, ArrowLeft, Maximize2, X, Minimize2,
} from "lucide-react";
import { learningModules, modalContent, type LearningModule } from "@/data/learningHubData";
import TickerBar from "@/components/trade-room/TickerBar";

/* ── demo videos per module ── */
const getDemoVideos = (lessons: number) =>
  Array.from({ length: Math.min(lessons, 3) }, (_, i) => ({
    id: i + 1,
    title: `Video ${i + 1}`,
    duration: ["8:24", "11:10", "9:45"][i],
  }));

/* ── Modal overlay ── */
const ContentModal = ({ type, onClose }: { type: string; onClose: () => void }) => {
  const content = modalContent[type];
  if (!content) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/70 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="glass-card w-full max-w-md p-5 rounded-2xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-foreground">{content.title}</h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="space-y-3">
          {content.body.map((line, i) => (
            <div key={i} className="flex gap-3 items-start">
              <div className="w-1 h-1 rounded-full bg-primary mt-2 flex-shrink-0" />
              <p className="text-xs text-muted-foreground leading-relaxed">{line}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ── Video Player ── */
const VideoPlayer = ({
  video,
  lessonNum,
  total,
  fullscreen,
  onToggleFullscreen,
}: {
  video: { id: number; title: string; duration: string };
  lessonNum: number;
  total: number;
  fullscreen: boolean;
  onToggleFullscreen: () => void;
}) => (
  <div
    className={`${
      fullscreen
        ? "fixed inset-0 z-50 bg-background flex items-center justify-center"
        : "aspect-video rounded-2xl overflow-hidden"
    } bg-muted/30 border border-border/30 relative group cursor-pointer`}
  >
    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-primary/10" />
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="w-12 h-12 md:w-16 md:h-16 rounded-full bg-primary/20 flex items-center justify-center group-hover:bg-primary/30 transition-all">
        <Play className="w-5 h-5 md:w-6 md:h-6 text-primary ml-1" />
      </div>
    </div>
    <span className="absolute bottom-3 left-3 md:bottom-4 md:left-4 text-[10px] md:text-xs text-muted-foreground">
      {video.title} · Lesson {lessonNum} of {total}
    </span>
    <button
      onClick={(e) => {
        e.stopPropagation();
        onToggleFullscreen();
      }}
      className="absolute top-3 right-3 md:top-4 md:right-4 w-7 h-7 rounded-lg bg-background/60 backdrop-blur-sm flex items-center justify-center hover:bg-background/80 transition-colors"
      title={fullscreen ? "Exit fullscreen" : "Fullscreen"}
    >
      {fullscreen ? (
        <Minimize2 className="w-3.5 h-3.5 text-foreground" />
      ) : (
        <Maximize2 className="w-3.5 h-3.5 text-foreground" />
      )}
    </button>
    {fullscreen && (
      <button
        onClick={onToggleFullscreen}
        className="absolute top-4 left-4 flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
      >
        <X className="w-4 h-4" />
        Close
      </button>
    )}
  </div>
);

/* ── Main Component ── */
const LearningHub = () => {
  const [selectedModule, setSelectedModule] = useState<LearningModule>(learningModules[2]);
  const [showModuleList, setShowModuleList] = useState(true);
  const [selectedVideo, setSelectedVideo] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [openModal, setOpenModal] = useState<string | null>(null);

  const completedCount = learningModules.filter((m) => m.completed).length;
  const totalProgress = Math.round(
    (completedCount / learningModules.length) * 100 +
      (selectedModule.progress || 0) / learningModules.length
  );

  const videos = getDemoVideos(selectedModule.lessons);
  const currentVideo = videos[selectedVideo];

  const handleSelectModule = (mod: LearningModule) => {
    setSelectedModule(mod);
    setSelectedVideo(0);
    setShowModuleList(false);
  };

  return (
    <div className="flex h-screen flex-col bg-background">
      <TickerBar />

      <div className="flex flex-1 overflow-hidden">
        {/* ── Module sidebar ── */}
        <div
          className={`${
            showModuleList ? "flex" : "hidden"
          } md:flex w-full md:w-72 md:min-w-[288px] border-r border-border/50 bg-card/40 flex-col`}
        >
          {/* Progress header */}
          <div className="p-4 md:p-5 border-b border-border/30">
            <div className="flex items-center gap-2 mb-3">
              <Award className="w-4 h-4 text-primary" />
              <h2 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                Course Progress
              </h2>
            </div>
            <div className="flex items-baseline gap-2 mb-2">
              <span className="text-3xl font-bold text-foreground">{totalProgress}%</span>
              <span className="text-xs text-muted-foreground">complete</span>
            </div>
            <div className="h-2 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-primary to-primary/60 transition-all"
                style={{ width: `${totalProgress}%` }}
              />
            </div>
          </div>

          {/* Modules list */}
          <div className="flex-1 overflow-y-auto scrollbar-thin p-3 space-y-1">
            {learningModules.map((mod) => (
              <button
                key={mod.id}
                onClick={() => handleSelectModule(mod)}
                className={`w-full text-left p-3 rounded-xl transition-all duration-200 flex items-center gap-3 group ${
                  selectedModule.id === mod.id
                    ? "bg-primary/10 border border-primary/20"
                    : "hover:bg-muted/40 border border-transparent"
                }`}
              >
                {mod.completed ? (
                  <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" />
                ) : (
                  <Circle className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-foreground truncate">{mod.title}</p>
                  <p className="text-[10px] text-muted-foreground">
                    {mod.lessons} lessons · {mod.duration}
                  </p>
                </div>
                <ChevronRight className="w-3 h-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
            ))}
          </div>
        </div>

        {/* ── Content area ── */}
        <div
          className={`${
            !showModuleList ? "flex" : "hidden"
          } md:flex flex-1 flex-col overflow-y-auto scrollbar-thin`}
        >
          {/* Mobile back button */}
          <button
            onClick={() => setShowModuleList(true)}
            className="md:hidden flex items-center gap-2 px-4 py-3 text-xs font-semibold text-muted-foreground border-b border-border/30"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to modules
          </button>

          <div className="p-4 md:p-6">
            <div className="max-w-3xl mx-auto space-y-5 md:space-y-6">
              {/* Module title */}
              <div>
                <h1 className="text-lg md:text-xl font-bold text-foreground mb-1">
                  {selectedModule.title}
                </h1>
                <p className="text-xs md:text-sm text-muted-foreground">
                  {selectedModule.lessons} lessons · {selectedModule.duration}
                </p>
              </div>

              {/* Video player */}
              <VideoPlayer
                video={currentVideo}
                lessonNum={selectedVideo + 1}
                total={videos.length}
                fullscreen={fullscreen}
                onToggleFullscreen={() => setFullscreen(!fullscreen)}
              />

              {/* Video list */}
              <div className="glass-card p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">
                  Videos · {videos.length} total
                </h3>
                <div className="space-y-2">
                  {videos.map((v, i) => (
                    <button
                      key={v.id}
                      onClick={() => setSelectedVideo(i)}
                      className={`w-full flex items-center gap-3 p-2.5 rounded-xl transition-all ${
                        selectedVideo === i
                          ? "bg-primary/10 border border-primary/20"
                          : "hover:bg-muted/30 border border-transparent"
                      }`}
                    >
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${
                          selectedVideo === i ? "bg-primary/20" : "bg-muted/40"
                        }`}
                      >
                        <Play
                          className={`w-3 h-3 ml-0.5 ${
                            selectedVideo === i ? "text-primary" : "text-muted-foreground"
                          }`}
                        />
                      </div>
                      <div className="flex-1 text-left">
                        <p className="text-xs font-semibold text-foreground">{v.title}</p>
                        <p className="text-[10px] text-muted-foreground">{v.duration}</p>
                      </div>
                      {selectedVideo === i && (
                        <span className="text-[9px] font-bold text-primary uppercase tracking-wide">
                          Playing
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Content action cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 md:gap-3">
                {[
                  { icon: BookOpen, label: "Notes", desc: "Key concepts" },
                  { icon: FileText, label: "Takeaways", desc: "Summary" },
                  { icon: HelpCircle, label: "Quiz", desc: "Test knowledge" },
                  { icon: Play, label: "Apply on Chart", desc: "Practice mode" },
                ].map(({ icon: Icon, label, desc }) => (
                  <button
                    key={label}
                    onClick={() => setOpenModal(label)}
                    className="glass-card p-3 md:p-4 text-left hover:border-primary/30 transition-all duration-200 group"
                  >
                    <Icon className="w-4 h-4 text-primary mb-2" />
                    <p className="text-[11px] md:text-xs font-semibold text-foreground">{label}</p>
                    <p className="text-[10px] text-muted-foreground">{desc}</p>
                  </button>
                ))}
              </div>

              {/* Key Takeaways card */}
              <button
                onClick={() => setOpenModal("Key Takeaways")}
                className="glass-card p-4 md:p-5 w-full text-left hover:border-primary/30 transition-all duration-200 group"
              >
                <div className="flex items-center justify-between mb-1">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Key Takeaways
                  </h3>
                  <span className="text-[10px] text-primary font-semibold group-hover:underline">
                    View →
                  </span>
                </div>
                <p className="text-[10px] text-muted-foreground">Click to read lesson highlights</p>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Modal */}
      {openModal && <ContentModal type={openModal} onClose={() => setOpenModal(null)} />}
    </div>
  );
};

export default LearningHub;
