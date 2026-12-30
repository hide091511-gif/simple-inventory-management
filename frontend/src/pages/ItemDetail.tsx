import {useEffect,useState} from 'react';
import type {Item} from '../types/item';
import {items} from '../api/items';
export function ItemDetail({id,go}:{id:string;go:(p:string)=>void}){
  const [item,setItem]=useState<Item|null>(null),[error,setError]=useState('');
  useEffect(()=>{let active=true;items.get(id).then(v=>{if(active)setItem(v);}).catch(e=>{if(active)setError(e.message);});return ()=>{active=false;};},[id]);
  return <><h1>備品詳細</h1>{error?<p role="alert" className="error">{error}</p>:!item?<p role="status">読み込み中…</p>:<div className="panel"><dl><dt>名称</dt><dd>{item.name}</dd><dt>分類</dt><dd>{item.category}</dd><dt>数量</dt><dd>{item.quantity}</dd><dt>保管場所</dt><dd>{item.location}</dd><dt>備考</dt><dd>{item.memo||'なし'}</dd></dl><button onClick={()=>go('/items/'+id+'/edit')}>編集</button></div>}<button className="secondary" onClick={()=>go('/items')}>一覧に戻る</button></>;
}
