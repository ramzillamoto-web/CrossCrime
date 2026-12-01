import React from 'react';
import crimeDossierBg from '../assets/images/crime_noir_dossier_bg_1790388566266.jpg';
import summerBg from '../assets/images/bg_summer_beach_sunny_1790297081118.jpg';
import tropicalBg from '../assets/images/bg_tropical_island_1790297093035.jpg';
import sweetsBg from '../assets/images/bg_sweet_dessert_world_1790297105863.jpg';

interface LayeredThematicBackgroundProps {
  theme: 'noir' | 'summer' | 'tropical' | 'sweets' | 'ocean' | 'custom';
}

export const LayeredThematicBackground: React.FC<LayeredThematicBackgroundProps> = ({ theme }) => {
  // Select matching scenic backdrop image
  let bgImage = crimeDossierBg;
  let scrimGradient = 'from-[#0e0e11]/98 via-[#0e0e11]/95 to-[#08080a]/99';
  let caseStampText = 'CONFIDENTIAL // CASE CC-2026';

  if (theme === 'tropical') {
    bgImage = tropicalBg;
    scrimGradient = 'from-[#0e0e11]/98 via-[#0e0e11]/95 to-[#08080a]/99';
    caseStampText = 'CONFIDENTIAL // CASE SC-808 (SMUGGLER COVE)';
  } else if (theme === 'sweets') {
    bgImage = sweetsBg;
    scrimGradient = 'from-[#0e0e11]/98 via-[#0e0e11]/95 to-[#08080a]/99';
    caseStampText = 'CONFIDENTIAL // CASE CC-101 (CYANIDE CONFECTIONERY)';
  } else if (theme === 'summer') {
    bgImage = summerBg;
    scrimGradient = 'from-[#0e0e11]/98 via-[#0e0e11]/95 to-[#08080a]/99';
    caseStampText = 'CONFIDENTIAL // CASE SH-404 (LAKESIDE HOMICIDE)';
  }

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10 user-select-none select-none">
      {/* Layer 0: High-Resolution Vintage Crime Dossier Paper Backdrop with slow drift */}
      <div
        className="absolute -inset-8 bg-cover bg-center transition-all duration-1000 ease-out transform scale-105 sm:animate-slow-drift"
        style={{
          backgroundImage: `url(${bgImage})`,
          opacity: 0.12,
        }}
      />

      {/* Layer 0.5: Measured Matte Noir Black Scrim ensuring ultra-high contrast */}
      <div className={`absolute inset-0 bg-gradient-to-b ${scrimGradient} transition-colors duration-700`} />

      {/* Layer 1: Subtle Forensic Grid & Dark Red Ambient Glow */}
      <div 
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(#dc2626 1px, transparent 1px)`,
          backgroundSize: '24px 24px'
        }}
      />

      {/* Deep Red Radial Vignette Ambient Spot */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[500px] bg-red-950/15 blur-[140px] rounded-full pointer-events-none" />

      {/* ================= FORENSIC CRIME EVIDENCE MOVING LAYERS (ALL THEMES) ================= */}
      {/* Angled Red Ink Stamp Watermark Top Left */}
      <div className="absolute top-16 sm:top-20 left-4 sm:left-12 pointer-events-none opacity-25 sm:opacity-40 transform -rotate-6 scale-75 sm:scale-100 origin-top-left select-none">
        <div className="border-2 sm:border-4 border-[#dc2626] text-white bg-[#7c070e] px-2.5 sm:px-4 py-1 sm:py-2 font-typewriter font-black text-xs sm:text-lg tracking-widest uppercase shadow-[0_0_15px_rgba(220,38,38,0.4)]">
          {caseStampText}
        </div>
      </div>

      {/* Blood-Red Forensic Evidence Accent Splatters */}
      <div className="absolute top-36 right-12 w-6 h-6 rounded-full bg-[#dc2626]/20 blur-[2px] animate-pulse-subtle" />
      <div className="absolute top-44 right-14 w-2.5 h-2.5 rounded-full bg-[#b91c1c]/30" />
      <div className="absolute top-40 right-20 w-1.5 h-1.5 rounded-full bg-[#991b1b]/25" />

      {/* Floating Subtle Noir Dust / Red Evidence Threads */}
      <div className="absolute bottom-1/4 left-1/6 w-2 h-2 rounded-full bg-[#dc2626]/40 blur-[1px] animate-particle-1" />
      <div className="absolute bottom-1/3 right-1/4 w-3 h-3 rounded-full bg-[#1c1917]/20 blur-[1px] animate-particle-2" />
      <div className="absolute bottom-1/2 left-1/3 w-2 h-2 rounded-full bg-[#dc2626]/30 blur-[1px] animate-particle-3" />
    </div>
  );
};

