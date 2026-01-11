import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { protocolMembersService } from '../../services/protocolMembersService'
import ProtocolPage from '../Protocol/ProtocolPage'
import Card from '../../components/common/Card'
import Button from '../../components/common/Button'
import Input from '../../components/common/Input'
import Loading from '../../components/common/Loading'
import { FaKey, FaLock } from 'react-icons/fa'

function ProtocolAccessPage() {
  const { code } = useParams()
  const navigate = useNavigate()
  const [member, setMember] = useState(null)
  const [codeInput, setCodeInput] = useState(code || '')
  const [loading, setLoading] = useState(!!code)
  const [error, setError] = useState(null)
  const [authenticated, setAuthenticated] = useState(false)

  useEffect(() => {
    const validateCode = async () => {
      if (!code) return

      setLoading(true)
      try {
        const memberData = await protocolMembersService.getMemberByCode(code.toUpperCase())
        setMember(memberData)
        setAuthenticated(true)
      } catch (err) {
        console.error('Error validating code:', err)
        setError('Code invalide')
      } finally {
        setLoading(false)
      }
    }

    validateCode()
  }, [code])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!codeInput.trim()) {
      setError('Veuillez entrer un code')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const memberData = await protocolMembersService.getMemberByCode(codeInput.toUpperCase())
      setMember(memberData)
      setAuthenticated(true)
      // Mettre à jour l'URL avec le code
      navigate(`/protocol/access/${codeInput.toUpperCase()}`, { replace: true })
    } catch (err) {
      console.error('Error validating code:', err)
      setError('Code invalide ou expiré')
    } finally {
      setLoading(false)
    }
  }

  if (loading && !authenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-amber-50 flex items-center justify-center px-4">
        <Loading size="lg" />
      </div>
    )
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-amber-50 flex items-center justify-center px-4">
        <Card className="max-w-md w-full">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FaLock className="text-primary-600 text-2xl" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Accès Protocole
            </h1>
            <p className="text-gray-600">
              Entrez votre code d'accès pour continuer
            </p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Code d'accès
              </label>
              <Input
                type="text"
                placeholder="Entrez votre code"
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                className="w-full uppercase"
                autoFocus
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={loading}
              className="w-full"
            >
              <FaKey className="mr-2" />
              {loading ? 'Vérification...' : 'Accéder'}
            </Button>
          </form>
        </Card>
      </div>
    )
  }

  // Si authentifié, afficher la page de protocole
  return <ProtocolPage eventId={member.event_id} member={member} />
}

export default ProtocolAccessPage
