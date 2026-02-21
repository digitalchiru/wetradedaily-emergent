import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2, Circle, Play, BookOpen, FileText, HelpCircle,
  ChevronRight, Award, ArrowLeft, Maximize2, X, Minimize2, ChevronDown,
} from "lucide-react";
import { learningModules, modalContent, getModuleVideos, type LearningModule } from "@/data/learningHubData";
import TickerBar from "@/components/trade-room/TickerBar";

/* ── Modal overlay ── */
const ContentModal = ({ type, onClose }: { type: string; onClose: () => void }) => {
  const content = modalContent[type];
  if (!content) return null;
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/70 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92, y: 16 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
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
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08, duration: 0.25 }}
              className="flex gap-3 items-start"
            >
              <div className="w-1 h-1 rounded-full bg-primary mt-2 flex-shrink-0" />
              <p className="text-xs text-muted-foreground leading-relaxed">{line}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
};

/* ── Video Player ── */
const VideoPlayer = ({
  video, lessonNum, total, fullscreen, onToggleFullscreen,
}: {
  video: { id: number; title: string; duration: string };
  lessonNum: number; total: number; fullscreen: boolean; onToggleFullscreen: () => void;
}) => (
  <div
    className={`${
      fullscreen ? "fixed inset-0 z-50 bg-background flex items-center justify-center" : "aspect-video rounded-2xl overflow-hidden"
    } bg-muted/30 border border-border/30 relative group cursor-pointer transition-all duration-300`}
  >
    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-primary/10" />
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="w-14 h-14 md:w-16 md:h-16 rounded-full bg-primary/20 flex items-center justify-center group-hover:bg-primary/30 transition-all duration-300 group-hover:scale-110">
        <Play className="w-5 h-5 md:w-6 md:h-6 text-primary ml-1" />
      </div>
    </div>
    <div className="absolute bottom-3 left-3 md:bottom-4 md:left-4 right-16">
      <p className="text-[10px] md:text-xs font-medium text-foreground/80 truncate">{video.title}</p>
      <p className="text-[9px] md:text-[10px] text-muted-foreground">Lesson {lessonNum} of {total} · {video.duration}</p>
    </div>
    <button
      onClick={(e) => { e.stopPropagation(); onToggleFullscreen(); }}
      className="absolute top-3 right-3 md:top-4 md:right-4 w-7 h-7 rounded-lg bg-background/60 backdrop-blur-sm flex items-center justify-center hover:bg-background/80 transition-colors"
    >
      {fullscreen ? <Minimize2 className="w-3.5 h-3.5 text-foreground" /> : <Maximize2 className="w-3.5 h-3.5 text-foreground" />}
    </button>
    {fullscreen && (
      <button onClick={onToggleFullscreen} className="absolute top-4 left-4 flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors">
        <X className="w-4 h-4" /> Close
      </button>
    )}
  </div>
);

/* ── Sidebar content (shared between mobile overlay & desktop) ── */
const SidebarContent = ({
  selectedModule, totalProgress, onSelectModule,
}: {
  selectedModule: LearningModule; totalProgress: number;
  onSelectModule: (mod: LearningModule) => void;
}) => (
  <>
    <div className="p-4 md:p-5 border-b border-border/30">
      <div className="flex items-center gap-2 mb-3">
        <Award className="w-4 h-4 text-primary" />
        <h2 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Course Progress</h2>
      </div>
      <div className="flex items-baseline gap-2 mb-2">
        <span className="text-3xl font-bold text-foreground">{totalProgress}%</span>
        <span className="text-xs text-muted-foreground">complete</span>
      </div>
      <div className="h-2 rounded-full bg-muted overflow-hidden">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-primary to-primary/60"
          animate={{ width: `${totalProgress}%` }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        />
      </div>
    </div>
    <div className="flex-1 overflow-y-auto scrollbar-thin p-3 space-y-1">
      {learningModules.map((mod) => (
        <button
          key={mod.id}
          onClick={() => onSelectModule(mod)}
          className={`w-full text-left p-3 rounded-xl transition-all duration-200 flex items-center gap-3 group touch-target ${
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
            <p className="text-[10px] text-muted-foreground">{mod.lessons} lessons · {mod.duration}</p>
          </div>
          <ChevronRight className="w-3 h-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
        </button>
      ))}
    </div>
  </>
);

/* ── Main Component ── */
const LearningHub = () => {
  const [selectedModule, setSelectedModule] = useState<LearningModule>(learningModules[2]);
  const [showModuleList, setShowModuleList] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [openModal, setOpenModal] = useState<string | null>(null);
  const [videosExpanded, setVideosExpanded] = useState(true);

  const completedCount = learningModules.filter((m) => m.completed).length;
  const totalProgress = Math.round(
    (completedCount / learningModules.length) * 100 +
      (selectedModule.progress || 0) / learningModules.length
  );

  const videos = getModuleVideos(selectedModule.id, selectedModule.lessons);
  const currentVideo = videos[selectedVideo];

  const handleSelectModule = (mod: LearningModule) => {
    setSelectedModule(mod);
    setSelectedVideo(0);
    setShowModuleList(false);
    setVideosExpanded(true);
  };

  return (
    <div className="flex h-screen flex-col bg-background">
      <TickerBar />

      <div className="flex flex-1 overflow-hidden relative">
        {/* ── Desktop sidebar (always visible md+) ── */}
        <div className="hidden md:flex w-72 min-w-[288px] border-r border-border/50 bg-card/40 flex-col">
          <SidebarContent
            selectedModule={selectedModule}
            totalProgress={totalProgress}
            onSelectModule={handleSelectModule}
          />
        </div>

        {/* ── Mobile sidebar overlay ── */}
        <AnimatePresence>
          {showModuleList && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="md:hidden fixed inset-0 z-30 bg-background/60 backdrop-blur-sm"
                onClick={() => setShowModuleList(false)}
              />
              <motion.div
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="md:hidden fixed inset-y-0 left-0 z-40 w-[85%] max-w-[320px] bg-card border-r border-border/50 flex flex-col"
              >
                <div className="flex items-center justify-between p-4 border-b border-border/30">
                  <h2 className="text-sm font-bold text-foreground">Modules</h2>
                  <button onClick={() => setShowModuleList(false)} className="text-muted-foreground hover:text-foreground touch-target flex items-center justify-center">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <SidebarContent
                  selectedModule={selectedModule}
                  totalProgress={totalProgress}
                  onSelectModule={handleSelectModule}
                />
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* ── Content area ── */}
        <div className="flex flex-1 flex-col overflow-y-auto scrollbar-thin">
          {/* Mobile top bar */}
          <button
            onClick={() => setShowModuleList(true)}
            className="md:hidden flex items-center gap-2 px-4 py-3 text-xs font-semibold text-muted-foreground border-b border-border/30 touch-target"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            All modules
          </button>

          <div className="p-4 md:p-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedModule.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="max-w-3xl mx-auto space-y-4 md:space-y-6"
              >
                {/* Module title */}
                <div>
                  <h1 className="text-lg md:text-xl font-bold text-foreground mb-1">{selectedModule.title}</h1>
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

                {/* Video list — collapsible */}
                <div className="glass-card overflow-hidden">
                  <button
                    onClick={() => setVideosExpanded(!videosExpanded)}
                    className="w-full flex items-center justify-between p-4 touch-target"
                  >
                    <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      Videos · {videos.length} total
                    </h3>
                    <motion.div animate={{ rotate: videosExpanded ? 180 : 0 }} transition={{ duration: 0.25 }}>
                      <ChevronDown className="w-4 h-4 text-muted-foreground" />
                    </motion.div>
                  </button>

                  <AnimatePresence initial={false}>
                    {videosExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="px-4 pb-4 space-y-1.5 max-h-[280px] overflow-y-auto scrollbar-thin">
                          {videos.map((v, i) => (
                            <button
                              key={v.id}
                              onClick={() => setSelectedVideo(i)}
                              className={`w-full flex items-center gap-3 p-2.5 rounded-xl transition-all touch-target ${
                                selectedVideo === i
                                  ? "bg-primary/10 border border-primary/20"
                                  : "hover:bg-muted/30 border border-transparent"
                              }`}
                            >
                              <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${
                                selectedVideo === i ? "bg-primary/20" : "bg-muted/40"
                              }`}>
                                <Play className={`w-3 h-3 ml-0.5 ${selectedVideo === i ? "text-primary" : "text-muted-foreground"}`} />
                              </div>
                              <div className="flex-1 text-left min-w-0">
                                <p className="text-xs font-semibold text-foreground truncate">{v.title}</p>
                                <p className="text-[10px] text-muted-foreground">{v.duration}</p>
                              </div>
                              {selectedVideo === i && (
                                <span className="text-[9px] font-bold text-primary uppercase tracking-wide flex-shrink-0">Playing</span>
                              )}
                            </button>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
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
                      className="glass-card p-3 md:p-4 text-left hover:border-primary/30 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 group touch-target"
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
                  className="glass-card p-4 md:p-5 w-full text-left hover:border-primary/30 transition-all duration-200 group touch-target"
                >
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Key Takeaways</h3>
                    <span className="text-[10px] text-primary font-semibold group-hover:underline">View →</span>
                  </div>
                  <p className="text-[10px] text-muted-foreground">Click to read lesson highlights</p>
                </button>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {openModal && <ContentModal type={openModal} onClose={() => setOpenModal(null)} />}
      </AnimatePresence>
    </div>
  );
};

export default LearningHub;
