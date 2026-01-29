
import React, { useEffect, useState, useRef } from 'react';

interface IntroVideoProps {
  onComplete: () => void;
}

const IntroVideo: React.FC<IntroVideoProps> = ({ onComplete }) => {
  const [phase, setPhase] = useState<'video' | 'flash' | 'black'>('video');
  const videoRef = useRef<HTMLVideoElement>(null);
  const transitionStarted = useRef(false);

  useEffect(() => {
    // Attempt to play with sound.
    if (videoRef.current) {
      videoRef.current.muted = false;
      videoRef.current.play().catch(err => {
        console.warn("Autoplay with sound might be blocked by browser policy until user interaction. Attempting muted autoplay fallback.", err);
        if (videoRef.current) {
          videoRef.current.muted = true;
          videoRef.current.play();
        }
      });
    }
  }, []);

  const startTransition = () => {
    if (transitionStarted.current) return;
    transitionStarted.current = true;
    
    setPhase('flash');
    // White flash for 300ms
    setTimeout(() => {
      setPhase('black');
      // Black screen for 500ms
      setTimeout(() => {
        onComplete();
      }, 500);
    }, 300);
  };

  return (
    <div 
      className="fixed inset-0 z-[1000] bg-black flex items-center justify-center overflow-hidden cursor-pointer"
      onClick={startTransition}
    >
      {phase === 'video' && (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          className="w-full h-full object-cover animate-in fade-in duration-500"
          onEnded={startTransition}
        >
          <source src="https://res.cloudinary.com/dynnrhsvx/video/upload/v1768928396/Untitled_design_1_bxxd4w.mp4" type="video/mp4" />
          Your browser does not support the video tag.
        </video>
      )}
      
      {phase === 'flash' && (
        <div className="absolute inset-0 bg-white z-[1001]" />
      )}
      
      {phase === 'black' && (
        <div className="absolute inset-0 bg-black z-[1002]" />
      )}

      {phase === 'video' && (
        <div className="absolute bottom-10 right-10 z-[1003] pointer-events-none opacity-20">
          <span className="text-white font-black text-[10px] tracking-[0.5em] uppercase">Click to Skip</span>
        </div>
      )}
    </div>
  );
};

export default IntroVideo;
