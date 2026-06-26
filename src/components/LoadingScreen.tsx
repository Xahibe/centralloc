export function LoadingScreen() {
  return (
    <div className="fixed inset-0 bg-white z-50 flex flex-col items-center justify-center">
      <div className="animate-bounce">
        <div className="w-20 h-20 bg-airbnb rounded-2xl flex items-center justify-center shadow-xl mb-6">
          <span className="text-white font-bold text-3xl">CL</span>
        </div>
      </div>
      <h2 className="text-xl font-semibold text-gray-700 mt-4">CentralLoc</h2>
      <div className="mt-8 flex space-x-2">
        <div className="w-3 h-3 bg-airbnb rounded-full animate-pulse"></div>
        <div className="w-3 h-3 bg-airbnb rounded-full animate-pulse" style={{ animationDelay: "0.2s" }}></div>
        <div className="w-3 h-3 bg-airbnb rounded-full animate-pulse" style={{ animationDelay: "0.4s" }}></div>
      </div>
    </div>
  );
}