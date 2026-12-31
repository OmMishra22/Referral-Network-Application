export function ConnectionMenu({peer,remove}:{peer:string;remove:()=>void}){
  return <details className="connection-menu">
    <summary aria-label={'Connection options for @'+peer}>•••</summary>
    <button type="button" className="secondary danger" onClick={e=>{
      e.currentTarget.closest('details')?.removeAttribute('open')
      if(confirm('Remove connection with @'+peer+'?'))remove()
    }}>Remove connection</button>
  </details>
}
