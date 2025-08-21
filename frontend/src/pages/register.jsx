import React from 'react'
import { post } from '../lib/api'
import { bufToB64Url, b64UrlToBuf } from '../lib/webauthn'

export default function Register(){
  const [identifier, setIdentifier] = React.useState('usuario@dominio.com')
  const [msg, setMsg] = React.useState('')

  async function handleRegister(){
    setMsg('Iniciando registro...')
    const options = await post('/webauthn/registration/begin', { identifier })
    // Translate some props to ArrayBuffers
    options.challenge = b64UrlToBuf(options.challenge)
    options.user.id = new TextEncoder().encode(options.user.id)

    if(options.excludeCredentials){
      options.excludeCredentials = options.excludeCredentials.map(c => ({
        type: c.type,
        id: b64UrlToBuf(c.id)
      }))
    }

    const cred = await navigator.credentials.create({ publicKey: options })
    const attestationResponse = {
      id: cred.id,
      rawId: bufToB64Url(cred.rawId),
      type: cred.type,
      response: {
        attestationObject: bufToB64Url(cred.response.attestationObject),
        clientDataJSON: bufToB64Url(cred.response.clientDataJSON)
      },
      clientExtensionResults: cred.getClientExtensionResults?.() || {}
    }

    const finished = await post('/webauthn/registration/finish', { identifier, attestationResponse })
    setMsg(`Registro OK. userId=${finished.userId}, credentialId=${finished.credentialId}`)
  }

  return (
    <div>
      <h2>Registro (sin contraseña)</h2>
      <input value={identifier} onChange={e=>setIdentifier(e.target.value)} style={{width:'100%', padding:8}}/>
      <button style={{marginTop:12}} onClick={handleRegister}>Crear passkey</button>
      <p>{msg}</p>
    </div>
  )
}
