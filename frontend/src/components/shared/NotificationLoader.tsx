export const NotificationLoader = () => {
  return (
    <div className="space-y-4 p-4">
      {[...Array(5)].map((_, index) => (
        <div key={index} className="flex items-start space-x-3">
          {/* Circular Loader */}
          <div className="w-4 h-4 bg-gray-300 rounded-full animate-pulse"></div>

          {/* Text Section */}
          <div className="flex-1">
            <div className="h-4 bg-gray-300 rounded w-20 mb-2 animate-pulse"></div>
            <div className="h-3 bg-gray-300 rounded w-40 mb-1 animate-pulse"></div>
            <div className="h-3 bg-gray-300 rounded w-32 animate-pulse"></div>
          </div>
        </div>
      ))}
    </div>
  );
};

