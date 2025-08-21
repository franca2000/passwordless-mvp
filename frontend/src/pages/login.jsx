import React from 'react'
import { post } from '../lib/api'
import { bufToB64Url, b64UrlToBuf } from '../lib/webauthn'

export default function Login(){
  const [identifier, setIdentifier] = React.useState('usuario@dominio.com')
  const [msg, setMsg] = React.useState('')

  async function handleLogin(){
    setMsg('Iniciando login...')
    const requestOptions = await post('/webauthn/authentication/begin', { identifier })
    requestOptions.challenge = b64UrlToBuf(requestOptions.challenge)
    if(requestOptions.allowCredentials){
      requestOptions.allowCredentials = requestOptions.allowCredentials.map(c => ({
        type: c.type,
        id: b64UrlToBuf(c.id)
      }))
    }
    const assertion = await navigator.credentials.get({ publicKey: requestOptions })
    const assertionResponse = {
      id: assertion.id,
      rawId: bufToB64Url(assertion.rawId),
      type: assertion.type,
      response: {
        authenticatorData: bufToB64Url(assertion.response.authenticatorData),
        clientDataJSON: bufToB64Url(assertion.response.clientDataJSON),
        signature: bufToB64Url(assertion.response.signature),
        userHandle: assertion.response.userHandle ? bufToB64Url(assertion.response.userHandle) : null
      }
    }
    const res = await post('/webauthn/authentication/finish', { identifier, assertionResponse })
    setMsg(`Login OK. access_token=${res.access_token.slice(0,10)}...`)
  }

  return (
    <div>
      <h2>Login (passwordless)</h2>
      <input value={identifier} onChange={e=>setIdentifier(e.target.value)} style={{width:'100%', padding:8}}/>
      <button style={{marginTop:12}} onClick={handleLogin}>Entrar con Face/Touch ID</button>
      <p>{msg}</p>
    </div>
  )
}
