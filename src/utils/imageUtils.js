/**
 * Redimensionne une image à une taille spécifique en gardant les proportions
 * Si l'image n'a pas les bonnes proportions, elle sera recadrée au centre
 * @param {File|string} image - Fichier image ou URL d'image
 * @param {number} targetWidth - Largeur cible (défaut: 1024)
 * @param {number} targetHeight - Hauteur cible (défaut: 650)
 * @returns {Promise<Blob>} Image redimensionnée sous forme de Blob
 */
export const resizeImage = async (image, targetWidth = 1024, targetHeight = 650) => {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    
    const img = new Image()
    img.crossOrigin = 'anonymous'
    
    img.onload = () => {
      try {
        // Définir les dimensions du canvas
        canvas.width = targetWidth
        canvas.height = targetHeight
        
        // Calculer les dimensions pour remplir le canvas tout en gardant les proportions
        const imgAspect = img.width / img.height
        const targetAspect = targetWidth / targetHeight
        
        let drawWidth = targetWidth
        let drawHeight = targetHeight
        let offsetX = 0
        let offsetY = 0
        
        if (imgAspect > targetAspect) {
          // L'image est plus large que la cible, on ajuste la hauteur
          drawHeight = targetHeight
          drawWidth = drawHeight * imgAspect
          offsetX = (targetWidth - drawWidth) / 2
        } else {
          // L'image est plus haute que la cible, on ajuste la largeur
          drawWidth = targetWidth
          drawHeight = drawWidth / imgAspect
          offsetY = (targetHeight - drawHeight) / 2
        }
        
        // Remplir le fond (au cas où il y aurait des zones vides)
        ctx.fillStyle = '#FFFFFF'
        ctx.fillRect(0, 0, targetWidth, targetHeight)
        
        // Dessiner l'image redimensionnée
        ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight)
        
        // Convertir en Blob
        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob)
            } else {
              reject(new Error('Erreur lors de la conversion de l\'image'))
            }
          },
          'image/jpeg',
          0.95 // Qualité JPEG
        )
      } catch (error) {
        reject(error)
      }
    }
    
    img.onerror = (error) => {
      reject(new Error('Erreur lors du chargement de l\'image'))
    }
    
    // Charger l'image depuis File ou URL
    if (image instanceof File) {
      const reader = new FileReader()
      reader.onload = (e) => {
        img.src = e.target.result
      }
      reader.onerror = () => {
        reject(new Error('Erreur lors de la lecture du fichier'))
      }
      reader.readAsDataURL(image)
    } else if (typeof image === 'string') {
      img.src = image
    } else {
      reject(new Error('Format d\'image non supporté'))
    }
  })
}

/**
 * Vérifie si une image a les dimensions spécifiées
 * @param {File|string} image - Fichier image ou URL d'image
 * @param {number} targetWidth - Largeur cible (défaut: 1024)
 * @param {number} targetHeight - Hauteur cible (défaut: 650)
 * @returns {Promise<boolean>} True si l'image a les bonnes dimensions
 */
export const checkImageDimensions = async (image, targetWidth = 1024, targetHeight = 650) => {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    
    img.onload = () => {
      resolve(img.width === targetWidth && img.height === targetHeight)
    }
    
    img.onerror = () => {
      reject(new Error('Erreur lors du chargement de l\'image'))
    }
    
    if (image instanceof File) {
      const reader = new FileReader()
      reader.onload = (e) => {
        img.src = e.target.result
      }
      reader.onerror = () => {
        reject(new Error('Erreur lors de la lecture du fichier'))
      }
      reader.readAsDataURL(image)
    } else if (typeof image === 'string') {
      img.src = image
    } else {
      reject(new Error('Format d\'image non supporté'))
    }
  })
}

/**
 * Génère une image de couverture avec un QR code superposé au coin inférieur droit
 * @param {string|File} coverImageUrl - URL ou fichier de l'image de couverture
 * @param {string} qrCodeDataUrl - Data URL du QR code (généré avec qrcode.react ou canvas)
 * @param {number} qrCodeSize - Taille du QR code en pixels (défaut: 200)
 * @param {number} margin - Marge du QR code depuis les bords (défaut: 20)
 * @param {number} coverWidth - Largeur de l'image de couverture (défaut: 1024)
 * @param {number} coverHeight - Hauteur de l'image de couverture (défaut: 650)
 * @returns {Promise<Blob>} Image combinée sous forme de Blob
 */
export const generateCoverWithQRCode = async (
  coverImageUrl,
  qrCodeDataUrl,
  qrCodeSize = 200,
  margin = 20,
  coverWidth = 1024,
  coverHeight = 650
) => {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    
    canvas.width = coverWidth
    canvas.height = coverHeight
    
    // Charger l'image de couverture
    const coverImg = new Image()
    coverImg.crossOrigin = 'anonymous'
    
    coverImg.onload = () => {
      // Dessiner l'image de couverture
      ctx.drawImage(coverImg, 0, 0, coverWidth, coverHeight)
      
      // Charger et dessiner le QR code
      const qrImg = new Image()
      qrImg.crossOrigin = 'anonymous'
      
      qrImg.onload = () => {
        try {
          // Position du QR code : coin inférieur droit avec marge
          const qrX = coverWidth - qrCodeSize - margin
          const qrY = coverHeight - qrCodeSize - margin
          
          // Dessiner un fond blanc pour le QR code (optionnel, pour meilleure lisibilité)
          const padding = 10
          ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'
          ctx.fillRect(
            qrX - padding,
            qrY - padding,
            qrCodeSize + (padding * 2),
            qrCodeSize + (padding * 2)
          )
          
          // Dessiner le QR code
          ctx.drawImage(qrImg, qrX, qrY, qrCodeSize, qrCodeSize)
          
          // Convertir en Blob
          canvas.toBlob(
            (blob) => {
              if (blob) {
                resolve(blob)
              } else {
                reject(new Error('Erreur lors de la conversion de l\'image'))
              }
            },
            'image/jpeg',
            0.95 // Qualité JPEG
          )
        } catch (error) {
          reject(error)
        }
      }
      
      qrImg.onerror = () => {
        reject(new Error('Erreur lors du chargement du QR code'))
      }
      
      qrImg.src = qrCodeDataUrl
    }
    
    coverImg.onerror = () => {
      reject(new Error('Erreur lors du chargement de l\'image de couverture'))
    }
    
    // Charger l'image de couverture
    if (coverImageUrl instanceof File) {
      const reader = new FileReader()
      reader.onload = (e) => {
        coverImg.src = e.target.result
      }
      reader.onerror = () => {
        reject(new Error('Erreur lors de la lecture du fichier de couverture'))
      }
      reader.readAsDataURL(coverImageUrl)
    } else if (typeof coverImageUrl === 'string') {
      coverImg.src = coverImageUrl
    } else {
      reject(new Error('Format d\'image de couverture non supporté'))
    }
  })
}

/**
 * Convertit un SVG en data URL d'image
 * @param {string} svgString - Chaîne SVG
 * @returns {Promise<string>} Data URL de l'image
 */
const svgToDataUrl = async (svgString) => {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    const img = new Image()
    
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(svgBlob)
    
    img.onload = () => {
      canvas.width = img.width
      canvas.height = img.height
      ctx.drawImage(img, 0, 0)
      const dataUrl = canvas.toDataURL('image/png')
      URL.revokeObjectURL(url)
      resolve(dataUrl)
    }
    
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Erreur lors de la conversion du SVG'))
    }
    
    img.src = url
  })
}

/**
 * Génère un QR code en data URL en utilisant un élément DOM SVG
 * Crée un élément QRCodeSVG temporaire et le convertit en image
 * @param {string} qrCodeValue - Valeur à encoder dans le QR code
 * @param {number} size - Taille du QR code (défaut: 200)
 * @returns {Promise<string>} Data URL du QR code
 */
export const generateQRCodeDataUrl = async (qrCodeValue, size = 200) => {
  return new Promise(async (resolve, reject) => {
    try {
      const React = await import('react')
      const ReactDOM = await import('react-dom/client')
      const { QRCodeSVG } = await import('qrcode.react')
      
      // Créer un conteneur temporaire
      const container = document.createElement('div')
      container.style.position = 'absolute'
      container.style.left = '-9999px'
      container.style.width = `${size}px`
      container.style.height = `${size}px`
      document.body.appendChild(container)
      
      // Créer une racine React et rendre le QR code
      const root = ReactDOM.createRoot(container)
      root.render(React.createElement(QRCodeSVG, {
        value: qrCodeValue,
        size: size,
        level: 'H',
        bgColor: '#FFFFFF',
        fgColor: '#000000',
      }))
      
      // Attendre que le QR code soit rendu
      setTimeout(() => {
        const svgElement = container.querySelector('svg')
        if (!svgElement) {
          document.body.removeChild(container)
          reject(new Error('Impossible de générer le QR code'))
          return
        }
        
        // Convertir le SVG en data URL
        const svgData = new XMLSerializer().serializeToString(svgElement)
        const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' })
        const url = URL.createObjectURL(svgBlob)
        
        const img = new Image()
        img.crossOrigin = 'anonymous'
        
        img.onload = () => {
          const canvas = document.createElement('canvas')
          canvas.width = size
          canvas.height = size
          const ctx = canvas.getContext('2d')
          ctx.drawImage(img, 0, 0)
          
          const dataUrl = canvas.toDataURL('image/png')
          URL.revokeObjectURL(url)
          document.body.removeChild(container)
          root.unmount()
          resolve(dataUrl)
        }
        
        img.onerror = () => {
          URL.revokeObjectURL(url)
          document.body.removeChild(container)
          root.unmount()
          reject(new Error('Erreur lors de la conversion du QR code'))
        }
        
        img.src = url
      }, 100) // Petite attente pour le rendu React
    } catch (error) {
      reject(error)
    }
  })
}
