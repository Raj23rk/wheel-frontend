import React from 'react';

const AnimatedBackground: React.FC = () => {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {/* Top golden radial ambient glow */}
      <div className="absolute top-[-10%] left-1/2 -translate-x-1/2 w-[700px] h-[450px] bg-gradient-to-b from-[#e6b94d]/15 via-[#2563eb]/10 to-transparent blur-3xl animate-pulse-glow" />

      {/* Bottom indigo ambient light */}
      <div className="absolute bottom-[-10%] left-1/4 w-[500px] h-[350px] bg-blue-900/15 rounded-full blur-3xl" />

      {/* Floating subtle sparkles / light spots */}
      <div className="absolute top-1/4 left-10 w-2 h-2 rounded-full bg-[#e6b94d]/40 blur-[1px] animate-float-slow" />
      <div
        className="absolute top-1/3 right-12 w-3 h-3 rounded-full bg-blue-300/30 blur-[1px] animate-float-slow"
        style={{ animationDelay: '1.5s' }}
      />
      <div
        className="absolute top-2/3 left-1/6 w-2.5 h-2.5 rounded-full bg-[#e6b94d]/50 blur-[1px] animate-float-slow"
        style={{ animationDelay: '2.5s' }}
      />
      <div
        className="absolute top-3/4 right-1/4 w-2 h-2 rounded-full bg-amber-200/30 blur-[1px] animate-float-slow"
        style={{ animationDelay: '3.5s' }}
      />
    </div>
  );
};

export default AnimatedBackground;
