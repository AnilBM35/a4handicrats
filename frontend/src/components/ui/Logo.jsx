import React from 'react';

const Logo = ({ className = '' }) => {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {/* Logo Image Placeholder - Replace /logo.png with your actual logo */}
      <div className="relative">
        <img 
          src="/logo.png" 
          alt="A4 Handicraft Logo" 
          className="h-12 w-auto object-contain"
          onError={(e) => {
            // Fallback if logo image not found
            e.target.style.display = 'none';
            e.target.nextElementSibling.style.display = 'flex';
          }}
        />
        <div className="hidden items-center justify-center bg-blue-600 text-white font-bold text-2xl rounded-lg px-4 py-2">
          A4
        </div>
      </div>
      <div>
        <div className="text-xl font-bold text-blue-600">A4 Handicraft</div>
        <div className="text-xs text-gray-500">Premium Quality</div>
      </div>
    </div>
  );
};

export default Logo;