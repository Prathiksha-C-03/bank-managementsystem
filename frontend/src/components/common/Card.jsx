/**
 * Card Component - Reusable card container
 */

const Card = ({
  children,
  className = '',
  title,
  subtitle,
  action,
  noPadding = false,
  ...props
}) => {
  return (
    <div
      className={`bg-white rounded-xl shadow-card transition-shadow duration-200 hover:shadow-card-hover ${className}`}
      {...props}
    >
      {(title || action) && (
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div>
            {title && <h3 className="text-lg font-semibold text-gray-800">{title}</h3>}
            {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
          </div>
          {action && <div>{action}</div>}
        </div>
      )}
      <div className={noPadding ? '' : 'p-6'}>
        {children}
      </div>
    </div>
  );
};

export default Card;
