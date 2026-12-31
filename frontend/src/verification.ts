type Evidence = {label:string;state:string;detail:string;date?:string}

// The public walkthrough has one fictional employer. Never derive these examples
// from a member's title, email, profile text, login provider or invitation.
export function checks({fictional,hr}:{fictional:boolean;hr:boolean}):Evidence[]{
  if(fictional && hr)return [
    {label:'Company registration',state:'Sample review',detail:'Maple Studio · Registry name matched.',date:'02 Dec 2026'},
    {label:'Company domain',state:'Sample check',detail:'A DNS challenge demonstrated domain control.',date:'03 Dec 2026'},
    {label:'Work mailbox',state:'Sample check',detail:'A one-time code confirmed mailbox access.',date:'05 Dec 2026'},
    {label:'Hiring authority',state:'Sample approval',detail:'Maple Studio administrator approved this recruiter.',date:'06 Dec 2026'},
  ]
  const mailbox={label:'Work mailbox',state:'Not checked',detail:'A local test code cannot establish access to an employer mailbox.'}
  if(hr)return [
    {label:'HR role',state:'Pilot access',detail:'This account can review referrals for its assigned sample company.'},
    {label:'Company registration and domain',state:'Not checked',detail:'No legal registry or domain ownership check.'},
    mailbox,
    {label:'Employer authorization',state:'Not checked',detail:'Company administrator approval has not been verified.'},
  ]
  return [
    {label:'Government ID',state:'Not required',detail:'You can apply without uploading identification.'},
    mailbox,
    {label:'Employer affiliation',state:'Not checked',detail:'Career details are self-reported.'},
  ]
}
