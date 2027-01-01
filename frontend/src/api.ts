export type Persona = 'hr' | 'professional'
export type Session = { companyId: number; judge?: boolean; google: boolean; members: boolean; persona: Persona | 'admin' | null; csrf: string }
export type Listing = { company: string; titles: string[] }

export class ApiError extends Error {
  readonly status: number
  readonly code?: string
  constructor(status: number, code?:string) {
    super('Request failed')
    this.status = status
    this.code = code
  }
}

// Fix the transport for the lifetime of this document, including in-flight UI work.
export const fictional=import.meta.env.MODE==='walkthrough'||location.hash==='#demo'
let actor='asha'
let sample:ReturnType<typeof import('./fictional').simulation>|undefined
let guidedCase=0
export function takeGuidedCase(){const id=guidedCase;guidedCase=0;return id||undefined}
export function selectSample(next:string,id=0){actor=next;guidedCase=id}

export async function request(path: string, options?: RequestInit) {
  if(fictional){
    const who=actor
    const {simulation}=await import('./fictional')
    sample??=simulation()
    const payload=typeof options?.body==='string'?JSON.parse(options.body):{}
    return Response.json(sample(who,path,payload,options?.method))
  }
  const response = await fetch('/api' + path, { cache: 'no-store', ...options })
  if (!response.ok) {
    const details = response.status===409 ? await response.json().catch(() => null) : null
    throw new ApiError(response.status,details?.code)
  }
  return response
}

export function post(path: string, csrf: string, body?: URLSearchParams | string) {
  const headers = new Headers({ 'X-CSRF-TOKEN': csrf })
  if (typeof body === 'string') headers.set('Content-Type', 'application/json')
  return request(path, { method: 'POST', headers, body })
}

export const session = async (): Promise<Session> => (await request('/session')).json()
export const login = (csrf: string, username: string, password: string) =>
  post('/login', csrf, new URLSearchParams({ username, password }))
export const register = (csrf: string, fields: FormData) =>
  post('/register', csrf, JSON.stringify({...Object.fromEntries(fields),company:Number(fields.get('company')) || null}))
export const logout = (csrf: string) => post('/logout', csrf)

export const listRoles = async (company: number): Promise<Listing> => (await request(`/companies/${company}/roles`)).json()
export const postRole = async (csrf: string, title: string, company: number): Promise<Listing> =>
  (await post(`/companies/${company}/roles`, csrf, JSON.stringify({ title }))).json()

export type Profile = { name: string; headline: string; skills: string; summary: string }
export const loadProfile = async (): Promise<Profile> => (await request('/me/profile')).json()
export const saveProfile = async (csrf: string, profile: Profile): Promise<Profile> =>
  (await request('/me/profile', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': csrf },
    body: JSON.stringify(profile),
  })).json()

export async function completions(from: number, until: number): Promise<import('./reports').Task[]> {
  return (await request(`/me/completions?from=${from}&until=${until}`)).json()
}

export type Mailbox = { mailpit:boolean; pending:boolean; address: string | null; testCode: string | null; verified: boolean }
export async function mailbox(csrf: string, payload?: { address: string } | { code: string }): Promise<Mailbox> {
  const path = '/me/email'
  return (await (payload
    ? post(path + ('code' in payload ? '/confirm' : ''), csrf, JSON.stringify(payload))
    : request(path))).json()
}
