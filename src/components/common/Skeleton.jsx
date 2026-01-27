/**
 * Composant Skeleton pour afficher des placeholders de chargement avec animation shimmer
 */
function Skeleton({ variant = 'text', width, height, className = '', count = 1, dark = false }) {
  const baseClasses = dark 
    ? 'bg-gray-700 rounded relative overflow-hidden'
    : 'bg-gray-200 rounded relative overflow-hidden'
  
  const variants = {
    text: 'h-4',
    title: 'h-6',
    heading: 'h-8',
    avatar: 'rounded-full',
    image: 'rounded-lg',
    card: 'rounded-lg',
    button: 'rounded',
  }

  const skeletonClasses = `${baseClasses} ${variants[variant] || variants.text} ${className}`

  const style = {}
  if (width) style.width = width
  if (height) style.height = height

  const shimmerClass = dark
    ? 'bg-gradient-to-r from-transparent via-gray-600/40 to-transparent'
    : 'bg-gradient-to-r from-transparent via-white/60 to-transparent'

  const skeletonElement = (
    <div
      className={skeletonClasses}
      style={style}
    >
      {/* Animation shimmer */}
      <div className={`absolute inset-0 -translate-x-full animate-shimmer ${shimmerClass}`} />
    </div>
  )

  if (count > 1) {
    return (
      <>
        {[...Array(count)].map((_, i) => (
          <div key={i} className={skeletonClasses} style={style}>
            <div className={`absolute inset-0 -translate-x-full animate-shimmer ${shimmerClass}`} />
          </div>
        ))}
      </>
    )
  }

  return skeletonElement
}

/**
 * Skeleton pour une carte de statistique
 */
export function StatCardSkeleton() {
  return (
    <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-xl shadow-lg p-6">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <Skeleton variant="text" width="60%" className="mb-2" dark />
          <Skeleton variant="heading" width="40%" dark />
        </div>
        <div className="w-12 h-12 bg-gray-700 rounded-full relative overflow-hidden">
          <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-gray-600/40 to-transparent" />
        </div>
      </div>
    </div>
  )
}

/**
 * Skeleton pour une carte d'événement
 */
export function EventCardSkeleton() {
  return (
    <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 h-full flex flex-col">
      <Skeleton variant="image" width="100%" height="192px" className="rounded-t-lg mb-4" dark />
      <div className="flex-1 px-4 pb-4">
        <Skeleton variant="title" width="80%" className="mb-3" dark />
        <div className="space-y-2 mb-4">
          <Skeleton variant="text" width="100%" dark />
          <Skeleton variant="text" width="90%" dark />
          <Skeleton variant="text" width="70%" dark />
          <Skeleton variant="text" width="60%" dark />
        </div>
      </div>
      <div className="px-4 pb-4 pt-4 border-t border-gray-700/50 flex gap-2">
        <Skeleton variant="button" width="100%" height="36px" dark />
        <Skeleton variant="button" width="100%" height="36px" dark />
        <Skeleton variant="button" width="40px" height="36px" dark />
      </div>
    </div>
  )
}

/**
 * Skeleton pour une ligne de tableau
 */
export function TableRowSkeleton({ columns = 4, dark = true }) {
  return (
    <tr className={dark ? 'bg-gray-800/50' : ''}>
      {[...Array(columns)].map((_, i) => (
        <td key={i} className="px-6 py-4 whitespace-nowrap">
          <Skeleton variant="text" width={i === 0 ? '80%' : '60%'} dark={dark} />
        </td>
      ))}
    </tr>
  )
}

/**
 * Skeleton pour une carte générique
 */
export function CardSkeleton({ dark = true }) {
  return (
    <div className={`bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-xl shadow-lg p-6 ${!dark ? 'bg-white' : ''}`}>
      <Skeleton variant="title" width="60%" className="mb-4" dark={dark} />
      <div className="space-y-3">
        <Skeleton variant="text" width="100%" dark={dark} />
        <Skeleton variant="text" width="90%" dark={dark} />
        <Skeleton variant="text" width="80%" dark={dark} />
      </div>
    </div>
  )
}

export default Skeleton
