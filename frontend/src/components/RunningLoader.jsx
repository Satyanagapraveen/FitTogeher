import React from 'react';

const RunningLoader = ({ className = "" }) => {
  return (
    <div className={`running-animation ${className}`}>
      <svg 
        width="24" 
        height="24" 
        viewBox="0 0 24 24" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        className="animate-run"
      >
        {/* Running person SVG */}
        <path 
          d="M13.5 5.5C14.6046 5.5 15.5 4.60457 15.5 3.5C15.5 2.39543 14.6046 1.5 13.5 1.5C12.3954 1.5 11.5 2.39543 11.5 3.5C11.5 4.60457 12.3954 5.5 13.5 5.5Z" 
          fill="currentColor"
        />
        <path 
          d="M6.5 23L8 17L11 19.5V23H13V18L9.5 15L10.5 10C12.1667 11.6667 15 13.4 17 14C17.5 14.1667 18.7 14.4 19.5 14C20.3 13.6 20.6667 12.8333 20.5 12.5C19.5 9.5 17.5 8.5 16 8L14 7.5L14.5 6H17V4H13L11.5 8.5L10 8L7 18L4 16L3 18.5L6.5 23Z"
          fill="currentColor"
        />
      </svg>
    </div>
  );
};

export default RunningLoader;