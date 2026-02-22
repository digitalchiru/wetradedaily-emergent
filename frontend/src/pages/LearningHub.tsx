/**
 * Learning Hub Page (Coming Soon)
 * SMC education and tutorials
 */

import { useState } from "react";
import { GraduationCap, BookOpen, Video, FileText, Award, Users, Zap, Menu } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AppSidebar } from '@/components/shared/AppSidebar';

export default function LearningHub() {
  const navigate = useNavigate();
  const [showSidebar, setShowSidebar] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <AppSidebar isOpen={showSidebar} onClose={() => setShowSidebar(false)} />
      
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-border/30 bg-card/80 backdrop-blur-sm">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowSidebar(true)}
              className="p-2 -ml-2 rounded-lg hover:bg-muted/50 transition-colors"
              data-testid="sidebar-toggle"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-chart-blue flex items-center justify-center">
                <GraduationCap className="w-4 h-4 text-white" />
              </div>
              <span className="font-semibold">Learning Hub</span>
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="p-4 max-w-6xl mx-auto">
        {/* Coming Soon Banner */}
        <div className="bg-gradient-to-r from-chart-blue/20 to-chart-blue/5 border border-chart-blue/30 rounded-2xl p-6 mb-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-xl bg-chart-blue/20 flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-chart-blue" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Learning Hub Coming Soon</h1>
              <p className="text-sm text-muted-foreground">Master Smart Money Concepts</p>
            </div>
          </div>
          <p className="text-sm text-muted-foreground mb-4">
            Learn institutional trading strategies with comprehensive tutorials, video courses, and real-time market examples.
          </p>
          <button 
            onClick={() => navigate('/trade-room')}
            className="px-4 py-2 rounded-lg bg-chart-blue text-white text-sm font-medium hover:opacity-90 transition-opacity"
          >
            Go to Trade Room
          </button>
        </div>

        {/* Preview Cards */}
        <h2 className="text-sm font-semibold text-muted-foreground mb-3">LEARNING MODULES</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { icon: BookOpen, title: 'SMC Fundamentals', desc: 'Market structure, liquidity, order flow basics' },
            { icon: Video, title: 'Video Tutorials', desc: 'Step-by-step visual guides for every concept' },
            { icon: FileText, title: 'Trade Playbooks', desc: 'Detailed setups with entry, SL, and TP rules' },
            { icon: Zap, title: 'Live Analysis', desc: 'Watch experts analyze markets in real-time' },
            { icon: Users, title: 'Community Q&A', desc: 'Ask questions and learn from other traders' },
            { icon: Award, title: 'Certification', desc: 'Prove your knowledge with our SMC certification' },
          ].map((item, i) => (
            <div key={i} className="glass-card p-4 opacity-60">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-lg bg-muted/50 flex items-center justify-center">
                  <item.icon className="w-5 h-5 text-muted-foreground" />
                </div>
                <h3 className="font-medium">{item.title}</h3>
              </div>
              <p className="text-xs text-muted-foreground">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
