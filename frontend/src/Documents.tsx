import { useState, type SubmitEvent } from 'react'
import { FileText } from 'lucide-react'
import { ApiError, post, request } from './api'

export async function download(id?:number) {
  try {
    const response = await request('/me/resume' + (id ? '?referral='+id : ''))
    const url = URL.createObjectURL(await response.blob())
    const link = document.createElement('a')
    link.href = url
    link.download = 'resume.pdf'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url),10000)
  } catch (e) { alert(e instanceof ApiError && e.status===503 ? 'Scanner unavailable. Start ClamAV to download.' : e instanceof ApiError && e.status===422 ? 'ClamAV rejected this file.' : 'This file is no longer available. Refresh to check access.') }
}

export function Documents({csrf,data,refresh}:{csrf:string;data:{resume:string;username:string};refresh:()=>void}) {
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState('')
  const [code,setCode] = useState('')
  const [message,setMessage] = useState('')
  async function upload(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    const form=e.currentTarget
    const file=new FormData(form).get('resume')
    setMessage('')
    setError('')
    if (!(file instanceof File) || file.size>2097152 || !file.name.toLowerCase().endsWith('.pdf'))
      return setError('Choose a PDF no larger than 2 MiB.')
    setBusy(true)
    try {
      const encoded=await new Promise<string>((resolve,reject) => {
        const reader=new FileReader()
        reader.onload=() => resolve(String(reader.result).split(',')[1])
        reader.onerror=() => reject(reader.error)
        reader.readAsDataURL(file)
      })
      await post('/me/resume',csrf,JSON.stringify({data:encoded}))
      form.reset()
      refresh()
      setMessage('Private résumé saved.')
    } catch (e) { setError(e instanceof ApiError && e.status===503 ? 'Scanner unavailable. Start ClamAV and retry. Your file was not saved.'
      : e instanceof ApiError && e.status===422 ? 'ClamAV rejected this document.' : 'Upload failed. Check the file and try again.') }
    finally {setBusy(false)}
  }
  async function replace(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    const form=e.currentTarget
    setBusy(true)
    setError('')
    try {
      const response=await post('/me/recovery',csrf,JSON.stringify(Object.fromEntries(new FormData(form))))
      setCode((await response.json()).code)
      form.reset()
    } catch (e) {setError(e instanceof ApiError && e.status===429 ? 'Too many attempts. Try again in 15 minutes.' : 'Check your current password.')}
    finally {setBusy(false)}
  }
  return <article className="card block-panel">
    <div className="between"><h2>Private résumé</h2><FileText className="success"/></div>
    <p className="hint my-3">Test PDF only · 2 MiB maximum. ClamAV scans uploads and downloads. Only attach a file you trust.</p>
    {data.resume && <button className="success mb-4" onClick={() => download()}>Download current résumé</button>}
    <form onSubmit={upload}>
      <input type="file" aria-label="Résumé PDF" name="resume" accept="application/pdf,.pdf" required/>
      <button className="secondary mt-3" disabled={busy}>{data.resume ? 'Replace résumé' : 'Upload résumé'}</button>
    </form>
    {message && <p role="status" className="success mt-3">{message}</p>}
    {!data.username.startsWith('g-') && <details className="mt-5">
      <summary className="cursor-pointer success font-semibold">Replace recovery code</summary>
      <p className="hint my-3">Your previous code will stop working. Save the new one in your password manager.</p>
      {code ? <>
        <input aria-label="New recovery code" value={code} readOnly onFocus={e => e.target.select()}/>
        <button className="secondary mt-2" onClick={() => setCode('')}>Saved · hide code</button>
      </> : <form onSubmit={replace}>
        <label>Current password<input name="password" type="password" required autoComplete="current-password"/></label>
        <button className="secondary mt-3" disabled={busy}>Generate new code</button>
      </form>}
    </details>}
    {error && <p role="alert" className="mt-3">{error}</p>}
  </article>
}
