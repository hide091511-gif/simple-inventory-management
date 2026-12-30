import {ItemForm} from '../components/ItemForm';
import {items} from '../api/items';
export function ItemCreate({go}:{go:(p:string)=>void}){
 return <><h1>備品登録</h1><ItemForm action="登録する" submit={async d=>{await items.create(d);go('/items');}} cancel={()=>go('/items')}/></>;
}
