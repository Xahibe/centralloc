export function LoadingScreen() {
  return (
    <div className="fixed inset-0 bg-white z-50 flex flex-col items-center justify-center">
      {/* Logo simple et robuste */}
      <div className="animate-bounce">
        <div className="w-20 h-20 bg-[#FF385C] rounded-2xl flex items-center justify-center shadow-xl">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 32 32"
            className="w-12 h-12"
            fill="none"
          >
            <circle cx="16" cy="16" r="15" fill="white" />
            <path d="M16 6C12 6 8 9 8 13C8 17 16 25 16 25C16 25 24 17 24 13C24 9 20 6 16 6Z" fill="#FF385C" />
            <rect x="12" y="12" width="8" height="7" fill="white" />
            <polygon points="11,12 16,8 21,12" fill="white" />
            <rect x="14" y="15" width="4" height="4" fill="#FF385C" />
            <circle cx="16" cy="13" r="1" fill="white" />
          </svg>
        </div>
      </div>

      <h2 className="text-xl font-semibold text-gray-700 mt-4">
        CentralLoc
      </h2>

      <div className="mt-8 flex space-x-2">
        <div className="w-3 h-3 bg-[#FF385C] rounded-full animate-pulse"></div>
        <div className="w-3 h-3 bg-[#FF385C] rounded-full animate-pulse" style={{ animationDelay: "0.2s" }}></div>
        <div className="w-3 h-3 bg-[#FF385C] rounded-full animate-pulse" style={{ animationDelay: "0.4s" }}></div>
      </div>
    </div>
  );
}