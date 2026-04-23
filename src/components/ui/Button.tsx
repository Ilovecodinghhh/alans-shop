export default function Button({ children, variant = 'primary', className = '', ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost' }) {
  const base = 'px-5 py-2.5 rounded-full font-medium text-sm transition';
  const variants = {
    primary: 'bg-primary-500 text-white hover:bg-primary-600 shadow-sm',
    secondary: 'bg-white text-primary-700 border border-primary-300 hover:bg-primary-50',
    ghost: 'text-gray-500 hover:text-primary-700 hover:bg-gray-50',
  };
  return <button className={`${base} ${variants[variant]} ${className}`} {...props}>{children}</button>;
}
