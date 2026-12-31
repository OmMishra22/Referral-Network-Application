import {useState} from 'react'

type Props={peer:string;value:number;save?:(n:number)=>Promise<boolean>;choose?:(n:number)=>void}

export function Priority({peer,value,save,choose}:Props){
  const [draft,setDraft]=useState<string>()
  const [busy,setBusy]=useState(false)
  const number=Number(draft??value)
  const valid=Number.isInteger(number)&&number>=1&&number<=5
  return <div className="flex items-center gap-2">
    <label className="hint" style={{display:"flex",alignItems:"center"}}>Priority
      <input type="number" min={1} max={5} step={1} required disabled={busy}
        aria-label={'Private priority for @'+peer} style={{width:'4.5rem',marginLeft:8}}
        value={draft??value} onChange={e=>{
          const v=e.target.value
          setDraft(v)
          if(choose)choose(e.target.validity.valid?Number(v):0)
        }}/>
    </label>
    {!valid?<small role="alert">Enter 1–5</small>:save && number!==value &&
      <button type="button" className="secondary" disabled={busy} onClick={async()=>{
        setBusy(true)
        try{if(await save(number))setDraft(undefined)}finally{setBusy(false)}
      }}>Save</button>}
  </div>
}
