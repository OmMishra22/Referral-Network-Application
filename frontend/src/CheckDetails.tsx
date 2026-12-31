import {ClipboardList} from 'lucide-react'
import {fictional} from './api'
import {checks} from './verification'

export function VerificationGuide(){
  return <details className="verification-guide mt-3">
    <summary className="cursor-pointer font-semibold">What would real verification require?</summary>
    <p className="hint my-3">Proposed for launch. These checks do not run here.</p>
    <dl>
      <dt>Company</dt>
      <dd>Match the legal name with an authorized PAN, GST or incorporation record. Separately prove control of the company domain with a one-time DNS record. Review the first company administrator independently.</dd>
      <dt>Each HR member</dt>
      <dd>Confirm a work mailbox at that domain using an expiring code, then get hiring access approved by a different authorized administrator at the same company.</dd>
      <dt>Both referrers</dt>
      <dd>Require current work mailbox confirmation before sharing candidate details. Confirm employment separately with the employer before showing an affiliation.</dd>
      <dt>Candidates</dt>
      <dd>Keep ID checks optional. With consent, an approved provider could confirm identity. Declining would not block an application or lower a score.</dd>
      <dt>After approval</dt>
      <dd>Show the check, scope and date. Recheck on expiry or a job change. Let members dispute claims and employers revoke outdated access.</dd>
    </dl>
  </details>
}

export function CheckDetails({hr}:{hr:boolean}){
  return <article className="card block-panel">
    <div className="between gap-2"><h2>Verification details</h2><ClipboardList className="success" size={21}/></div>
    <p className="hint my-3"><b>Labels only.</b> {fictional&&hr?'All checks and dates below are fictional examples.':'No real identity checks run here. Never submit ID numbers, certificates or selfies.'}</p>
    <details><summary className="cursor-pointer font-semibold">View check status</summary>
    <dl>{checks({fictional,hr}).map(row=><div className="check-item" key={row.label}>
      <dt className="between flex-wrap gap-2"><strong>{row.label}</strong><span>{row.state}</span></dt>
      <dd className="hint mt-1">{row.date && <b>{row.date} · </b>}{row.detail}</dd>
    </div>)}</dl>
    <p className="panel-note mt-3 text-sm">Mailbox access alone does not establish employment or referral quality. Verification adds no points in this pilot.</p>
    </details>
    <VerificationGuide/>
  </article>
}
