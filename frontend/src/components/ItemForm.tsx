import {useState} from 'react';
import type {FormEvent} from 'react';
import type {ItemInput} from '../types/item';
export function ItemForm({initial,submit,cancel,action}:{initial?:ItemInput;submit:(d:ItemInput)=>Promise<void>;cancel:()=>void;action:string}){
  const [name,setName]=useState(initial?.name??'');
  const [category,setCategory]=useState(initial?.category??'');
  const [quantity,setQuantity]=useState(String(initial?.quantity??0));
  const [location,setLocation]=useState(initial?.location??'');
  const [memo,setMemo]=useState(initial?.memo??'');
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  async function save(e:FormEvent){
    e.preventDefault();setError('');
    if(!name.trim()||!category.trim()||!location.trim()||!/^\d+$/.test(quantity)||Number(quantity)>4294967295){setError('必須項目と数量を確認してください。');return;}
    setBusy(true);
    try{await submit({name:name.trim(),category:category.trim(),quantity:Number(quantity),location:location.trim(),memo:memo||null});}
    catch(e){setError(e instanceof Error?e.message:'保存できませんでした。');}
    finally{setBusy(false);}
  }
  return <form onSubmit={save} className="panel form">
    {error&&<p role="alert" className="error">{error}</p>}
    <label>名称（必須）<input required maxLength={100} value={name} onChange={e=>setName(e.target.value)}/></label>
    <label>分類（必須）<input required maxLength={50} value={category} onChange={e=>setCategory(e.target.value)}/></label>
    <label>数量（必須）<input required type="number" min={0} max={4294967295} step={1} value={quantity} onChange={e=>setQuantity(e.target.value)}/></label>
    <label>保管場所（必須）<input required maxLength={100} value={location} onChange={e=>setLocation(e.target.value)}/></label>
    <label>備考（任意）<textarea maxLength={500} value={memo} onChange={e=>setMemo(e.target.value)}/></label>
    <div className="actions"><button type="submit" disabled={busy}>{busy?'処理中…':action}</button><button type="button" className="secondary" disabled={busy} onClick={cancel}>キャンセル</button></div>
  </form>;
}
