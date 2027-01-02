// In-memory transport for the real React member screens. Never fall back to HTTP.
import type { Referral } from './memberInbox'
type EventRow={id:number;action:string;at:number;actor:string;stage:string;interviewAt?:number}
type Row=Referral & {hideSecond?:boolean;hideHr?:boolean;receivedAt?:number;followUp?:number;events:EventRow[]}
type Input={stage?:string;discover?:boolean;page?:number;hide?:boolean;id?:number;peer?:string;recipient?:string;referrer?:string;action?:string;priority?:number;
  title?:string;job?:number;advance?:boolean;note?:string;at?:number;vouch?:string;search?:string;
  lane?:string;candidate?:string;filter?:string;start?:number;end?:number}
const people:Record<string,string>={asha:'Asha Patel',ben:'Ben Taylor',noor:'Noor Ali',maya:'Maya Shah',
  ira:'Ira Lee',sam:'Sam Reed',alex:'Alex Kim',leah:'Leah Roy',jon:'Jon Park',dev:'Dev Rao',nia:'Nia Hall'}
const company='Maple Studio'
const day=86400000
const complete=['rejected','closed','hired','withdrawn','expired','declined']
const pair=(a:string,b:string)=>[a,b].sort().join(':')
const matches=(text:string,q='')=>text.toLowerCase().includes(q.toLowerCase())

export function simulation(){
  const now=Date.now()
  const links=new Map(['asha:ben','ben:noor','ben:maya','maya:noor'].map(key=>[key,'accepted']))
  // Illustrative prior performance only. Live credibility is computed by Spring from MySQL.
  // Ben's starting value mirrors the five decided cases in JudgeAccounts.seedDecisions.
  const examples:Record<string,number>={ben:52,noor:40,nia:74}
  const sampleScores=Object.values(examples)
  const neutral=sampleScores.reduce((sum,value)=>sum+value,0)/sampleScores.length
  const score=(who:string)=>examples[who]
  const rank=(who:string)=>Number((17.5*((priorities[who]??3)-1)+.3*(score(who)??neutral)).toFixed(2))
  const priorities:Record<string,number>={ben:4,noor:5}
  const titles=['Frontend engineer','Product designer','Data analyst']
  const cases:Row[]=[]
  const notices:{id:number;owner:string;kind:string;title:string;at:number;seen:boolean;destination:string;delivery:string}[]=[]
  function notice(owner:string,kind:string,title:string){
    notices.unshift({id:notices.length+1,owner,kind,title,at:Date.now(),seen:false,destination:'Inbox',delivery:'OFF'})
  }
  function event(row:Row,actor:string,action:string,stage:string,at=Date.now()){
    row.stage=stage
    row.events.unshift({id:row.events.length+1,action,actor,stage,at,interviewAt:action==='interview'?row.interviewAt:undefined})
    row.deadline=['requested','invited','accepted','routing','handoff','proposed'].includes(stage)?at+day*(['accepted','routing'].includes(stage)?10:stage==='invited'?3:stage==='requested'?7:5):null
    if(stage==='delivered')row.receivedAt??=at
  }
  function seed(candidate:string,title:string,stage:string,second=false){
    const r:Row={id:cases.length+1,candidate,candidateName:people[candidate],referrer:'ben',stage:'requested',
      allowHidden:true,title,note:'I build accessible tools for small teams.',career:'React · Java · Product engineering',
      link:'',company:1,job:null,recipient:null,recipientName:'',recipientHeadline:'',vouch:'',deadline:null,reminded:false,
      holdUntil:null,attached:false,events:[]}
    cases.unshift(r)
    event(r,candidate,'request','requested',now-3*day)
    if(stage==='requested')return r
    event(r,'ben','accept','accepted',now-2*day)
    r.vouch='We shipped a redesign together and cut onboarding time in half.'
    if(second){
      r.second='noor';r.secondName=people.noor
      event(r,'ben','delegate','handoff',now-day)
      event(r,candidate,'approveSecond','invited',now-day)
      if(stage==='invited')return r
      event(r,'noor','accept','routing',now-day)
    }
    r.recipient='maya';r.recipientName=people.maya
    event(r,r.second||'ben','propose','proposed',now-day)
    if(stage==='proposed')return r
    const t=now-(stage==='hired'?2*day/5:3600000)
    event(r,candidate,'approve','delivered',t)
    if(stage==='delivered')return r
    event(r,'maya','screen','screening',t+1000)
    if(stage==='screening'){r.followUp=now-1000;return r}
    if(stage==='rejected'){event(r,'maya','reject','rejected',t+2000);return r}
    event(r,'maya','shortlist','shortlisted',t+2000)
    if(stage==='shortlisted')return r
    r.interviewAt=stage==='interview'?now+3600000:t+4000
    event(r,'maya','interview','interview',t+3000)
    if(stage==='interview')return r
    r.attendedAt=t+5000
    event(r,'maya','attended','interview',t+5000)
    event(r,'maya','offer','offer',t+6000)
    if(stage==='hired')event(r,'maya','hire','hired',now-60000)
    return r
  }
  seed('asha','Frontend engineer','requested')
  seed('asha','Product designer','proposed').hideHr=true
  seed('ira','Data analyst','invited',true)
  seed('alex','UX researcher','delivered',true)
  seed('sam','Product manager','screening')
  seed('asha','Design engineer','interview',true).hideSecond=true
  seed('asha','QA engineer','offer')
  seed('jon','Backend engineer','hired',true)
  seed('dev','UI designer','rejected')
  for(const who of ['ben','noor'])notice(who,'REFERRAL_HIRED','A referral resulted in a hire')
  notice('asha','INTERVIEW','Interview scheduled. Check Upcoming in your inbox.')
  return (me:string,url:string,b:Input={},method='GET')=>{
    const [path,params]=url.split('?')
    const q=new URLSearchParams(params)
    const hr=me==='maya'
    if(path.startsWith('/hr/')&&!hr)throw Error('HR only')
    const contact=(peer:string)=>({peer,name:people[peer],headline:peer==='maya'?'Talent partner':'Product engineering',
      company:peer==='maya'?1:null,priority:hr?priorities[peer]??3:undefined})
    const contacts=Object.keys(people).filter(x=>links.has(pair(me,x))).map(peer=>{
      const state=links.get(pair(me,peer))
      return {...contact(peer),status:state==='accepted'?state:state===me?'sent':'incoming'}
    })
    const mine=(r:Row)=>r.referrer===me||r.second===me&&r.stage!=='handoff'
    for(const row of cases)if(row.deadline && row.deadline<=Date.now()&&!complete.includes(row.stage)){
      event(row,'[system]','expire','expired',row.deadline)
      notice(row.candidate,'EXPIRED','Your referral expired before delivery.')
    }
    const visible=cases.filter(r=>r.candidate===me||mine(r)&&!complete.includes(r.stage)||hr&&r.receivedAt&&r.stage!=='withdrawn')
    const delivered=visible.filter(r=>r.receivedAt)
    const roles=titles.map((title,i)=>({id:i+1,title,company:1}))
    function mask(r:Row,actor:string){
      if(r.candidate!==me)return actor
      if(r.hideSecond&&actor===r.second)return '[referrer]'
      if(r.hideHr&&actor===r.recipient)return '[hr]'
      return actor
    }
    const project=(r:Row)=>({...r,events:undefined,followUp:undefined,contactEmail:hr?r.candidate+'@example.test':undefined,
      ...(r.stage==='withdrawn'?{note:'',link:'',career:null,vouch:'',interviewAt:null}:{}),
      ...(me===r.candidate&&r.hideHr?{recipient:'[hr]',recipientName:'HR',vouch:''}:{}),
      ...(me===r.candidate&&r.hideSecond?{second:'[referrer]',secondName:'Another referrer',vouch:''}:{})})
    function paged<T>(rows:T[],page=b.page??0){
      return {items:rows.slice(page*10,page*10+10),more:rows.length>page*10+10}
    }
    switch(path){
      case '/companies/1/roles':
        if(b.title)titles.push(b.title)
        return {company,titles:titles.slice(-10).reverse()}
      case '/network':{
        const count=(stage:string)=>cases.filter(r=>mine(r)&&r.stage===stage).length
        const list=paged(visible.filter(r=>matches(r.candidateName,b.candidate)&&(!b.lane||b.lane==='all'||
          (b.lane==='candidate'?r.candidate:b.lane==='first'?r.referrer:r.second)===me)),Number(q.get('page')))
        const network=paged(contacts,Number(q.get('people')))
        const jobs=paged(roles,Number(q.get('jobs')))
        return {username:me,email:me+'@example.test',roles:jobs.items,companies:[{id:1,name:company}],connections:network.items,invitations:[],
          outcomes:{hired:count('hired'),rejected:count('rejected'),closed:count('closed')},
          cases:list.items.map(project),more:{page:list.more,people:network.more,jobs:jobs.more}}
      }
      case '/notifications':{
        const items=notices.filter(n=>n.owner===me)
        const start=Number(q.get('page'))*10
        return {items:items.slice(start,start+10),more:items.length>start+10,unread:items.filter(n=>!n.seen).length}
      }
      case '/notifications/read':{
        const n=notices.find(x=>x.owner===me&&x.id===b.id)
        if(n)n.seen=true
        return {}
      }
      case '/me/completions':return cases.flatMap(r=>r.events.filter(e=>e.actor===me).map(e=>({at:e.at,type:e.action})))
      case '/referrals/outcomes':{
        if(hr||!['hired','rejected','closed'].includes(b.stage??''))throw Error('Invalid outcome')
        return paged(cases.filter(r=>r.receivedAt && mine(r) && r.stage===b.stage)
          .map(r=>({name:r.candidateName,company,role:r.title,at:r.events[0].at})).sort((a,b)=>b.at-a.at))
      }
      case '/referrals/history':{
        const row=visible.find(r=>r.id===Number(q.get('referral')))
        return row?.events.filter(e=>!q.has("before")||e.id<Number(q.get("before"))).slice(0,11).map(e=>({...e,actor:mask(row,e.actor)}))??[]
      }
      case '/connections':
        if(!b.peer)return Object.keys(people).sort().filter(x=>x!==me&&x>(q.get('after')||'')&&
          !links.has(pair(x,me))&&matches(people[x]+' @'+x,q.get('prefix')||'')).slice(0,11).map(peer=>({peer,name:people[peer]}))
        if(b.priority!=null){
          if(!hr||!Number.isInteger(b.priority)||b.priority<1||b.priority>5)throw Error('Invalid priority')
          priorities[b.peer]=b.priority
        }
        if(b.action==='invite'||b.action==='accept')links.set(pair(me,b.peer),b.action==='invite'?me:'accepted')
        else if(b.action!=='priority')links.delete(pair(me,b.peer))
        return {}
      case '/hr/sources':
        if(b.discover)return paged(Object.keys(people).filter(x=>x!==me&&!links.has(pair(me,x))&&matches(people[x]+' @'+x,b.search))
          .map(peer=>({peer,name:people[peer],credibility:score(peer)})).sort((a,b)=>(b.credibility??neutral)-(a.credibility??neutral)||a.peer.localeCompare(b.peer)))
        return paged(contacts.filter(c=>c.status==='accepted'&&(!b.priority||b.priority===c.priority)&&matches(c.name+' @'+c.peer,b.search))
          .map(c=>({...c,credibility:score(c.peer),rankScore:rank(c.peer)})).sort((a,b)=>b.rankScore-a.rankScore))
      case '/hr/report':{
        const rows=delivered.filter(r=>r.receivedAt!>=b.start!&&r.receivedAt!<b.end!)
        const count=(action:string)=>rows.filter(r=>r.events.some(e=>e.action===action)).length
        const hires=rows.filter(r=>r.stage==='hired')
        return {received:rows.length,reviewed:rows.filter(r=>r.stage!=='delivered').length,shortlisted:count('shortlist'),
          interviewed:count('attended'),rejected:count('reject'),hired:hires.length,
          averageMs:hires.length?hires.reduce((n,r)=>n+r.events[0].at-r.receivedAt!,0)/hires.length:null}
      }
      case '/hr/queue':{
        const rows=delivered.filter(r=>!complete.includes(r.stage)&&matches([r.candidateName,r.title,r.referrer,r.second].join(' '),b.search))
          .map(r=>({...project(r),followUp:r.followUp,finalReferrer:r.second||r.referrer,rankScore:rank(r.second||r.referrer),credibility:score(r.second||r.referrer),priority:priorities[r.second||r.referrer]??3}))
        const filter=(k:string)=>rows.filter(r=>k==='all'||k===r.stage||k==='due'&&r.followUp&&r.followUp<b.end!||
          k==='held'&&r.holdUntil||k==='today'&&r.stage==='interview'&&r.interviewAt!>=b.start!&&r.interviewAt!<b.end!)
        return {...paged(filter(b.filter||'all').sort((a,b)=>b.rankScore-a.rankScore||b.receivedAt!-a.receivedAt!)),
          totals:{total:rows.length,today:filter('today').length,due:filter('due').length,held:filter('held').length,offers:filter('offer').length}}
      }
      case '/referrals':{
        const title=b.title||titles[b.job!-1]
        if(cases.some(c=>c.candidate===me&&c.referrer===b.referrer&&!complete.includes(c.stage)&&c.title.trim().toLowerCase()===title.trim().toLowerCase()))throw Error('Duplicate request')
        const r=seed(me,b.title||titles[b.job!-1],'requested')
        r.note=b.note||'';r.referrer=b.referrer!;r.advance=b.advance;r.job=b.job??null
        r.events[0].at=Date.now();r.deadline=Date.now()+7*day
        notice(r.referrer,'REQUEST','New referral request')
        return {}
      }
      case '/hr/follow-up':case '/hr/priority':case '/referrals/act':{
        const r=visible.find(x=>x.id===b.id)
        if(!r)throw Error('No access')
        if(path==='/hr/follow-up'){r.followUp=b.at;return {}}
        if(path==='/hr/priority'){priorities[r.second||r.referrer]=b.priority!;return {}}
        const action=b.action!
        const next:Record<string,string>={accept:r.stage==='invited'?'routing':'accepted',delegate:r.advance?'invited':'handoff',
          approveSecond:'invited',propose:r.advance?'delivered':'proposed',approve:'delivered',decline:'declined',withdraw:'withdrawn',
          screen:'screening',shortlist:'shortlisted',interview:'interview',offer:'offer',hire:'hired',reject:'rejected',close:'closed'}
        if(action==='delegate'){r.hideSecond=b.hide;r.second=b.recipient;r.secondName=people[b.recipient!]}
        if(action==='propose'){r.hideHr=b.hide;r.recipient=b.recipient!;r.recipientName=people[b.recipient!]}
        if(b.vouch)r.vouch=b.vouch
        if(['interview','attended','noShow','offer','hire'].includes(action)&&!hr)throw Error('HR only')
        if(action==='offer' && (r.stage!=='interview'||(!r.attendedAt&&!r.noShow)))throw Error('Record attendance')
        if(action==='hire' && r.stage!=='offer')throw Error('Offer required')
        if(action==='interview'){r.interviewAt=b.at;r.attendedAt=undefined;r.noShow=false}
        if(action==='attended'||action==='noShow'){
          if(r.stage!=='interview'||!r.interviewAt||r.interviewAt>Date.now()||r.attendedAt||r.noShow)throw Error('Check interview time')
          if(action==='attended')r.attendedAt=Date.now()
          else r.noShow=true
        }
        if(action==='remind')r.reminded=true
        if(action==='withdraw')for(const who of [r.referrer,r.stage!=='handoff'?r.second:null,r.receivedAt?r.recipient:null])if(who)notice(who,'WITHDRAWN','A referral was withdrawn')
        if(action==='hold'||action==='resume')r.holdUntil=action==='hold'?Date.now()+day:null
        const deadline=r.deadline
        event(r,me,action,next[action]||r.stage)
        if(!next[action])r.deadline=deadline
        if(['hired','rejected','closed'].includes(r.stage)){
          for(const who of [r.referrer,r.second])if(who)notice(who,r.stage==='hired'?'REFERRAL_HIRED':r.stage.toUpperCase(),r.stage==='hired'?'A referral resulted in a hire':'Referral outcome · '+r.stage)
        }
        if(me!==r.candidate)notice(r.candidate,action==='hire'?'HIRED':'UPDATE',action==='hire'?"You're hired!":action==='interview'?'Interview scheduled. Check Upcoming in your inbox.':'Your referral has an update')
        if(r.receivedAt&&!hr)notice('maya','DELIVERY','New HR delivery')
        if(r.stage==='invited')notice('noor','SECOND','Review a referral')
        return {}
      }
      default:throw Error('Unsupported fictional operation '+method)
    }
  }
}
