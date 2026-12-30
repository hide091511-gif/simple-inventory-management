import {useState,useEffect} from 'react';
import type {Item} from '../types/item';
import {ItemForm} from '../components/ItemForm';
import {items} from '../api/items';
export function ItemEdit({id,go}:{id:string;go:(p:string)=>void}){
 const [item,setItem]=useState<Item|null>(null),[error,setError]=useState('');
 useEffect(()=>{let active=true;items.get(id).then(v=>{if(active)setItem(v);}).catch(e=>{if(active)setError(e.message);});return ()=>{active=false;};},[id]);
 return <><h1>備品編集</h1>{error?<><p role="alert" className="error">{error}</p><button onClick={()=>go('/items')}>一覧に戻る</button></>:item?<ItemForm initial={item} action="保存する" submit={async d=>{await items.update(id,d);go('/items');}} cancel={()=>go('/items/'+id)}/>:<p role="status">読み込み中…</p>}</>;
}
