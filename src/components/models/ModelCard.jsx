import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { FaStar, FaHeart } from 'react-icons/fa'

const ModelCard = ({ model, index }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay: index * 0.1 }}
      className="group"
    >
      <div className="bg-gray-800/80 backdrop-blur-md border border-gray-700/50 rounded-2xl overflow-hidden hover:scale-105 transition-all duration-300 shadow-xl hover:shadow-purple-500/25">
        {/* Image du modèle */}
        <div className="relative h-64 overflow-hidden">
          <img
            src={model.image_url || '/api/placeholder/400/300'}
            alt={model.name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          />
          
          {/* Badge de prix */}
          <div className="absolute top-4 right-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-3 py-1 rounded-full text-sm font-bold shadow-lg">
            {model.price ? `${model.price} €` : 'Sur devis'}
          </div>

          {/* Badge favori */}
          <button className="absolute top-4 left-4 bg-gray-900/80 backdrop-blur-sm text-white p-2 rounded-full hover:bg-red-500/80 transition-colors">
            <FaHeart className="w-4 h-4" />
          </button>

          {/* Overlay au hover */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end">
            <div className="p-4">
              <Link 
                to={`/models/${model.id}`}
                className="bg-white text-purple-600 px-4 py-2 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
              >
                Voir les détails
              </Link>
            </div>
          </div>
        </div>

        {/* Contenu */}
        <div className="p-6">
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1">
              <h3 className="text-xl font-bold text-white mb-1 group-hover:text-purple-400 transition-colors">
                {model.name}
              </h3>
              <p className="text-sm text-purple-400 font-medium">
                {model.category}
              </p>
            </div>
            
            {/* Rating */}
            <div className="flex items-center gap-1">
              <FaStar className="text-yellow-400 w-4 h-4" />
              <span className="text-white text-sm font-medium">
                {model.rating || 4.8}
              </span>
            </div>
          </div>

          <p className="text-gray-300 text-sm mb-4 line-clamp-2">
            {model.description || 'Modèle d\'invitation élégant et moderne pour votre événement spécial.'}
          </p>

          {/* Tags */}
          <div className="flex flex-wrap gap-2 mb-4">
            {model.tags?.slice(0, 3).map((tag, tagIndex) => (
              <span 
                key={tagIndex}
                className="bg-purple-900/30 border border-purple-500/30 text-purple-300 text-xs px-2 py-1 rounded-full"
              >
                {tag}
              </span>
            ))}
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <Link 
              to={`/models/${model.id}`}
              className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white py-2 px-4 rounded-lg font-medium hover:from-purple-700 hover:to-pink-700 transition-all duration-300 text-center"
            >
              Personnaliser
            </Link>
            <button className="bg-gray-700 text-gray-300 py-2 px-3 rounded-lg hover:bg-gray-600 transition-colors">
              <FaHeart className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export default ModelCard
