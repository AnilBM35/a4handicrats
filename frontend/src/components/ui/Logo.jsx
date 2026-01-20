import React from 'react';
import { Link } from 'react-router-dom';

const Logo = ({ className = "" }) => {
  return (
    <Link to="/" className={`flex items-center gap-2 ${className}`}>
      <div className="flex items-center">
        <img
          src="/logo.png"
          alt="A4 Handicraft"
          className="h-10 w-auto object-contain"
        />
        <div className="ml-2 flex flex-col">
          <span className="text-xl font-bold text-gray-900 leading-none tracking-tight">
            A4 <span className="text-blue-600">Handicraft</span>
          </span>
          <span className="text-[10px] text-gray-500 uppercase tracking-widest font-medium mt-0.5">
            Premium Quality
          </span>
        </div>
      </div>
    </Link>
  );
};

export default Logo;