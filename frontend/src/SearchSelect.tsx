import { Children, isValidElement, useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import './search-select.css'

type Props = {
  children: ReactNode
  name?: string
  'aria-label'?: string
  required?: boolean
  value?: string | number
  defaultValue?: string | number
  onPick?: (value:string) => void
}

export function SearchSelect(props:Props) {
  const options = Children.toArray(props.children).flatMap(child => {
    if (!isValidElement<{children:ReactNode;value?:string|number;disabled?:boolean}>(child)) return []
    const label = Children.toArray(child.props.children).join('')
    return [{label,value:String(child.props.value ?? label),disabled:child.props.disabled}]
  })
  const initial = String(props.defaultValue ?? options[0]?.value ?? '')
  const [local,setLocal] = useState(initial)
  const [query,setQuery] = useState<string|null>(null)
  const [highlight,setHighlight] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const id = useId()
  const selected = options.find(o => o.value === String(props.value ?? local))
  const open = query !== null
  const matches = options.filter(o => !o.disabled && o.label.toLowerCase().includes(query?.trim().toLowerCase() ?? ''))
  const active = matches[highlight] ? highlight : 0

  useEffect(() => {
    const form = input.current?.form
    function reset() { setLocal(initial); setQuery(null) }
    form?.addEventListener('reset',reset)
    return () => form?.removeEventListener('reset',reset)
  },[initial])
  useEffect(() => {
    if (open) document.getElementById(id+active)?.scrollIntoView({block:'nearest'})
  },[open,active,id,query])

  function search(term:string) { setQuery(term); setHighlight(0) }
  function pick(value:string) {
    setLocal(value)
    setQuery(null)
    props.onPick?.(value)
  }
  return <span className="search-select">
    {props.name && <input type="hidden" name={props.name} value={selected?.value ?? ''}/>}
    <input ref={input} role="combobox" autoComplete="off" aria-autocomplete="list" aria-label={props['aria-label']}
      aria-expanded={open} aria-controls={open ? id : undefined} aria-activedescendant={open && matches.length ? id+active : undefined}
      required={props.required} placeholder={selected?.label || 'Type to filter'}
      value={query ?? (selected?.disabled ? '' : selected?.label ?? '')}
      onFocus={() => search('')} onClick={() => {if (!open) search('')}}
      onBlur={() => setQuery(null)} onChange={e => search(e.target.value)}
      onKeyDown={e => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault()
          if (!open) search('')
          else if (matches.length) setHighlight((active + (e.key==='ArrowUp' ? -1 : 1) + matches.length)%matches.length)
        } else if (open && e.key === 'Enter') {
          e.preventDefault()
          if (matches[active]) pick(matches[active].value)
        } else if (open && e.key === 'Escape') {
          e.preventDefault()
          e.stopPropagation()
          setQuery(null)
        }
      }}/>
    <ChevronDown size={16} aria-hidden/>
    {open && <span id={id} role="listbox" aria-label={props['aria-label'] ?? 'Available options'}>
      {matches.map((item,index) => <span role="option" id={id+index} key={item.value}
        aria-selected={item.value===selected?.value} data-active={index===active}
        onMouseDown={e => e.preventDefault()} onClick={e => {e.preventDefault();pick(item.value)}}>
        {item.label}
      </span>)}
      {!matches.length && <span role="status">No matches</span>}
    </span>}
  </span>
}
