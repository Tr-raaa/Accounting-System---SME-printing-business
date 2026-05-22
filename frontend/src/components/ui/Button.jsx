const variants = {
  primary:
    'bg-primary text-cream hover:bg-teal focus:ring-teal',
  secondary:
    'bg-olive text-white hover:bg-primary focus:ring-olive',
  outline:
    'border-2 border-primary text-primary hover:bg-primary hover:text-cream',
  ghost: 'text-primary hover:bg-cream/80',
  danger: 'bg-rose text-white hover:opacity-90',
};

const sizes = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-sm',
  lg: 'px-6 py-3 text-base',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled,
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`
        inline-flex items-center justify-center gap-2 rounded-xl font-medium
        transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2
        disabled:opacity-50 disabled:cursor-not-allowed
        ${variants[variant]} ${sizes[size]} ${className}
      `}
      {...props}
    >
      {children}
    </button>
  );
}
