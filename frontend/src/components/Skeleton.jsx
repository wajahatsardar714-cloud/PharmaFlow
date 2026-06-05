const Skeleton = ({ lines = 3 }) => (
  <div className="animate-pulse space-y-3">
    {Array.from({ length: lines }).map((_, index) => (
      <div key={index} className="h-3 rounded-full bg-tealbrand-100" />
    ))}
  </div>
);

export default Skeleton;
