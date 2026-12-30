import {useEffect,useState} from 'react';
import type {FormEvent} from 'react';
import type {Item} from '../types/item';
import {items} from '../api/items';
import {DeleteConfirm} from '../components/DeleteConfirm';
export function ItemList({go}:{go:(p:string)=>void}){
  const [rows,setRows]=useState<Item[]>([]);
  const [name,setName]=useState(''),[category,setCategory]=useState('');
  const [search,setSearch]=useState({name:'',category:''});
  const [pending,setPending]=useState<Item|null>(null);
  const [busy,setBusy]=useState(false),[loading,setLoading]=useState(true),[error,setError]=useState('');
  useEffect(()=>{let active=true;setLoading(true);setError('');items.list(search.name,search.category).then(v=>{if(active)setRows(v);}).catch(e=>{if(active){setRows([]);setError(e.message);}}).finally(()=>{if(active)setLoading(false);});return ()=>{active=false;};},[search]);
  function find(e:FormEvent){e.preventDefault();setSearch({name,category});}
  async function remove(){if(!pending)return;setBusy(true);setError('');try{await items.remove(pending.item_id);setPending(null);setSearch({...search});}catch(e){setError(e instanceof Error?e.message:'削除に失敗しました。');}finally{setBusy(false);}}
  return <><div className="heading"><div><h1>備品一覧</h1><p>備品の数量と保管場所を確認できます。</p></div><button onClick={()=>go('/items/new')}>＋ 新規登録</button></div>
    <form className="panel search" onSubmit={find}><label>名称<input value={name} maxLength={100} placeholder="名称で検索" onChange={e=>setName(e.target.value)}/></label><label>分類<input value={category} maxLength={50} placeholder="分類で絞り込み" onChange={e=>setCategory(e.target.value)}/></label><button type="submit">検索</button><button type="button" className="secondary" onClick={()=>{setName('');setCategory('');setSearch({name:'',category:''});}}>クリア</button></form>
    {error&&<p role="alert" className="error">{error}</p>}
    {pending&&<DeleteConfirm item={pending} busy={busy} onCancel={()=>setPending(null)} onConfirm={remove}/>}
    <div className="panel table">{loading?<p role="status">読み込み中…</p>:error?<p>検索を再試行してください。</p>:rows.length===0?<p>該当する備品がありません。</p>:<><p>{rows.length}件</p><table><thead><tr><th>名称</th><th>分類</th><th>数量</th><th>保管場所</th><th>操作</th></tr></thead><tbody>{rows.map(i=><tr key={i.item_id}><td>{i.name}</td><td>{i.category}</td><td>{i.quantity}</td><td>{i.location}</td><td><button className="secondary" disabled={!!pending} onClick={()=>go('/items/'+i.item_id)}>詳細</button> <button className="danger" disabled={!!pending} onClick={()=>setPending(i)}>削除</button></td></tr>)}</tbody></table></>}</div></>;
}
