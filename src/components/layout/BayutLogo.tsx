export default function BayutLogo() {
  return (
    <div className="flex items-center space-x-2">
      {/* Icon: House in magnifying glass */}
      <div className="relative flex-shrink-0">
        <svg 
          className="w-6 h-6 sm:w-7 sm:h-7 text-[#00A862]" 
          viewBox="0 0 24 24" 
          fill="none" 
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Magnifying glass circle */}
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" fill="none"/>
          {/* House shape */}
          <path 
            d="M12 7L8 11H10V16H14V11H16L12 7Z" 
            stroke="currentColor" 
            strokeWidth="2" 
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      {/* Logo Text */}
      <span className="text-xl sm:text-2xl font-bold lowercase">
        <span className="text-[#00A862]">bay</span>
        <span className="text-[#00A862]/70">ut</span>
      </span>
    </div>
  );
}

