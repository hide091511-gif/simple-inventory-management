import {useEffect,useState} from 'react';
import {ItemList} from './pages/ItemList';
import {ItemDetail} from './pages/ItemDetail';
import {ItemCreate} from './pages/ItemCreate';
import {ItemEdit} from './pages/ItemEdit';
export function App(){
 const [path,setPath]=useState(location.pathname);
 useEffect(()=>{const h=()=>setPath(location.pathname);window.addEventListener('popstate',h);return ()=>window.removeEventListener('popstate',h);},[]);
 function go(p:string){history.pushState(null,'',p);setPath(p);window.scrollTo(0,0);}
 const m=path.match(/^\/items\/(\d+)(\/edit)?$/);
 return <><header><button className="brand" onClick={()=>go('/items')}>かんたん備品管理</button></header><main>{path==='/'||path==='/items'?<ItemList key={path} go={go}/>:path==='/items/new'?<ItemCreate go={go}/>:m?m[2]?<ItemEdit key={path} id={m[1]} go={go}/>:<ItemDetail key={path} id={m[1]} go={go}/>:<><h1>ページが見つかりません</h1><button onClick={()=>go('/items')}>一覧へ</button></>}</main></>;
}
