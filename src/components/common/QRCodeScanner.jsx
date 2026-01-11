import { useEffect, useRef, useState } from 'react'
import { FaTimes } from 'react-icons/fa'
import { motion, AnimatePresence } from 'framer-motion'

function QRCodeScanner({ onScan, onError, onClose }) {
  const qrCodeRef = useRef(null)
  const html5QrCodeRef = useRef(null)
  const [error, setError] = useState(null)
  const [scanning, setScanning] = useState(false)

  useEffect(() => {
    const startScanner = async () => {
      try {
        setError(null)
        setScanning(true)
        console.log('Starting QR scanner...', scanning)

        // Attendre que l'élément DOM soit disponible
        const elementId = 'qr-reader'
        let retries = 0
        const maxRetries = 10
        
        while (retries < maxRetries) {
          const element = document.getElementById(elementId)
          if (element) {
            console.log('QR reader element found')
            break
          }
          await new Promise(resolve => setTimeout(resolve, 100))
          retries++
        }

        const element = document.getElementById(elementId)
        if (!element) {
          throw new Error('Élément QR scanner non trouvé dans le DOM après ' + maxRetries + ' tentatives')
        }

        console.log('Importing html5-qrcode...')
        // Importer html5-qrcode dynamiquement
        const { Html5Qrcode } = await import('html5-qrcode')
        console.log('Html5Qrcode imported successfully')
        
        const html5QrCode = new Html5Qrcode(elementId)
        html5QrCodeRef.current = html5QrCode
        console.log('Html5Qrcode instance created')

        // Configuration de la caméra - essayer d'abord avec environment (caméra arrière)
        // Si ça échoue, on essaiera avec user (caméra avant) dans le catch
        const cameraConfig = {
          facingMode: 'environment', // Caméra arrière sur mobile (préférée pour scanner)
        }

        // Options de scan - configuration simple et compatible
        const scanConfig = {
          fps: 10,
          qrbox: { width: 250, height: 250 }, // Taille fixe pour meilleure compatibilité
        }

        console.log('Starting camera with config:', cameraConfig, scanConfig)
        await html5QrCode.start(
          cameraConfig,
          scanConfig,
          (decodedText) => {
            console.log('QR code scanned:', decodedText)
            if (onScan) {
              // Fonction pour extraire le token de l'URL
              const extractToken = (text) => {
                // Nettoyer le texte
                text = text.trim()
                
                // Vérifier si c'est une URL contenant /invitation/
                if (text.includes('/invitation/')) {
                  // Extraire la partie après /invitation/
                  const parts = text.split('/invitation/')
                  if (parts.length > 1) {
                    let token = parts[1]
                    // Nettoyer le token (enlever les paramètres de requête, fragments, slash final, etc.)
                    token = token.split('?')[0].split('#')[0].split('/')[0].trim()
                    return token
                  }
                }
                
                // Vérifier si c'est déjà un UUID valide
                const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
                if (uuidPattern.test(text)) {
                  return text
                }
                
                // Si aucun pattern ne correspond, retourner le texte nettoyé
                return text
              }
              
              const token = extractToken(decodedText)
              
              if (token) {
                onScan(token)
                stopScanner()
              }
            }
          },
          (errorMessage) => {
            // Erreur de scan ignorée (continue à scanner)
            // Ne pas afficher d'erreur pour les erreurs de scan normales
          }
        )
      } catch (err) {
        console.error('Error starting QR scanner:', err)
        let errorMessage = 'Erreur lors du démarrage du scanner'
        
        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          errorMessage = 'Accès à la caméra refusé. Veuillez autoriser l\'accès à la caméra dans les paramètres de votre navigateur.'
        } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
          errorMessage = 'Aucune caméra trouvée sur cet appareil.'
        } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
          errorMessage = 'La caméra est déjà utilisée par une autre application. Veuillez fermer les autres applications utilisant la caméra.'
        } else if (err.name === 'OverconstrainedError' || err.name === 'ConstraintNotSatisfiedError') {
          // Essayer avec une configuration alternative (caméra avant)
          console.log('Trying with alternative camera config (user facing)...')
          try {
            const element = document.getElementById('qr-reader')
            if (!element) {
              throw new Error('Élément non trouvé')
            }
            
            const { Html5Qrcode } = await import('html5-qrcode')
            const html5QrCode = new Html5Qrcode('qr-reader')
            html5QrCodeRef.current = html5QrCode
            
            // Configuration alternative avec caméra avant
            await html5QrCode.start(
              { facingMode: 'user' },
              { fps: 10, qrbox: { width: 250, height: 250 } },
              (decodedText) => {
                if (onScan) {
                  const extractToken = (text) => {
                    text = text.trim()
                    if (text.includes('/invitation/')) {
                      const parts = text.split('/invitation/')
                      if (parts.length > 1) {
                        let token = parts[1]
                        token = token.split('?')[0].split('#')[0].split('/')[0].trim()
                        return token
                      }
                    }
                    const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
                    if (uuidPattern.test(text)) {
                      return text
                    }
                    return text
                  }
                  const token = extractToken(decodedText)
                  if (token) {
                    onScan(token)
                    stopScanner()
                  }
                }
              },
              () => {}
            )
            setError(null)
            setScanning(true)
            return
          } catch (retryErr) {
            console.error('Retry with user facing failed:', retryErr)
            // Dernière tentative : configuration minimale
            try {
              const element = document.getElementById('qr-reader')
              if (element) {
                const { Html5Qrcode } = await import('html5-qrcode')
                const html5QrCode = new Html5Qrcode('qr-reader')
                html5QrCodeRef.current = html5QrCode
                
                await html5QrCode.start(
                  {}, // Configuration minimale
                  { fps: 10, qrbox: { width: 250, height: 250 } },
                  (decodedText) => {
                    if (onScan) {
                      const extractToken = (text) => {
                        text = text.trim()
                        if (text.includes('/invitation/')) {
                          const parts = text.split('/invitation/')
                          if (parts.length > 1) {
                            let token = parts[1]
                            token = token.split('?')[0].split('#')[0].split('/')[0].trim()
                            return token
                          }
                        }
                        const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
                        if (uuidPattern.test(text)) {
                          return text
                        }
                        return text
                      }
                      const token = extractToken(decodedText)
                      if (token) {
                        onScan(token)
                        stopScanner()
                      }
                    }
                  },
                  () => {}
                )
                setError(null)
                setScanning(true)
                return
              }
            } catch (finalErr) {
              console.error('Final retry failed:', finalErr)
              errorMessage = 'Impossible de démarrer la caméra. Vérifiez que votre appareil a une caméra et que les permissions sont accordées.'
            }
          }
        } else if (err.message?.includes('html5-qrcode') || err.message?.includes('Cannot find module')) {
          errorMessage = 'Bibliothèque de scan non disponible. Veuillez installer html5-qrcode: npm install html5-qrcode'
        } else {
          errorMessage = `Erreur: ${err.message || err.toString()}`
        }
        
        setError(errorMessage)
        if (onError) onError(errorMessage)
        setScanning(false)
      }
    }

    // Démarrer le scanner après un court délai pour s'assurer que le DOM est prêt
    const timer = setTimeout(() => {
      startScanner()
    }, 100)

    return () => {
      clearTimeout(timer)
      stopScanner()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // Dépendances vides car onScan et onError sont stables

  const stopScanner = async () => {
    if (html5QrCodeRef.current) {
      try {
        await html5QrCodeRef.current.stop()
        await html5QrCodeRef.current.clear()
        html5QrCodeRef.current = null
        setScanning(false)
        if (onClose) onClose()
      } catch (err) {
        console.error('Error stopping scanner:', err)
      }
    }
  }

  const handleClose = () => {
    stopScanner()
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative bg-black rounded-lg overflow-hidden"
      >
        <div className="relative w-full" style={{ aspectRatio: '16/9', maxHeight: '500px', minHeight: '300px' }}>
          <div 
            id="qr-reader" 
            ref={qrCodeRef} 
            className="w-full h-full"
            style={{ minHeight: '300px' }}
          />
          
          {/* Overlay avec cadre de scan */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="relative">
              {/* Cadre de scan */}
              <div className="w-64 h-64 border-4 border-primary-500 rounded-lg">
                {/* Coins décoratifs */}
                <div className="absolute -top-1 -left-1 w-8 h-8 border-t-4 border-l-4 border-primary-500 rounded-tl-lg" />
                <div className="absolute -top-1 -right-1 w-8 h-8 border-t-4 border-r-4 border-primary-500 rounded-tr-lg" />
                <div className="absolute -bottom-1 -left-1 w-8 h-8 border-b-4 border-l-4 border-primary-500 rounded-bl-lg" />
                <div className="absolute -bottom-1 -right-1 w-8 h-8 border-b-4 border-r-4 border-primary-500 rounded-br-lg" />
              </div>
            </div>
          </div>

          {/* Instructions */}
          <div className="absolute bottom-4 left-0 right-0 text-center pointer-events-none">
            <p className="text-white text-sm bg-black bg-opacity-50 px-4 py-2 rounded-lg inline-block">
              Positionnez le QR code dans le cadre
            </p>
          </div>

          {/* Bouton fermer */}
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 p-2 bg-black bg-opacity-50 text-white rounded-full hover:bg-opacity-70 transition-colors z-10"
            title="Fermer la caméra"
          >
            <FaTimes className="text-xl" />
          </button>
        </div>

        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg mt-4">
            <p className="text-sm text-red-600">{error}</p>
            <p className="text-xs text-gray-500 mt-2">
              Vous pouvez toujours entrer le token manuellement dans le champ ci-dessus.
            </p>
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  )
}

export default QRCodeScanner
