export default function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-white rounded-2xl border border-pastel-green/20 shadow-sm p-6 ${className}`}>
      {children}
    </div>
  );
}
