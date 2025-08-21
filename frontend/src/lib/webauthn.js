// Helpers for base64url conversion
export function bufToB64Url(buf){
  const b64 = btoa(String.fromCharCode(...new Uint8Array(buf)))
  return b64.replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')
}

export function b64UrlToBuf(b64url){
  const pad = '='.repeat((4 - (b64url.length % 4)) % 4)
  const b64 = (b64url + pad).replace(/-/g,'+').replace(/_/g,'/')
  const str = atob(b64)
  const bytes = new Uint8Array(str.length)
  for(let i=0;i<str.length;i++) bytes[i] = str.charCodeAt(i)
  return bytes.buffer
}
