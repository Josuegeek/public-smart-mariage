import { motion } from 'framer-motion'

const Card = ({ children, className = '', hover = false, dark = false, ...props }) => {
  const baseStyles = dark 
    ? 'bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-xl shadow-lg p-6'
    : 'bg-white rounded-lg shadow-md p-6'
  const hoverStyles = hover 
    ? dark 
      ? 'hover:bg-gray-800/70 hover:shadow-xl hover:shadow-purple-500/10 transition-all duration-300 hover:scale-105'
      : 'hover:shadow-lg transition-shadow duration-200'
    : ''

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`${baseStyles} ${hoverStyles} ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  )
}

export default Card
