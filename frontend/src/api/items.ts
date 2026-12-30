import type {Item,ItemInput} from '../types/item';
const base='/api/items';
function csrf(){return document.cookie.split('; ').find(v=>v.startsWith('XSRF-TOKEN='))?.split('=')[1];}
async function request<T>(url:string, method='GET', data?:ItemInput):Promise<T> {
  const headers:Record<string,string>={Accept:'application/json'};
  if(method!=='GET') {
    if(!csrf()) await request<Item[]>(base);
    const token=csrf();
    if(!token) throw new Error('安全な接続を確認できません。');
    headers['X-XSRF-TOKEN']=decodeURIComponent(token);
  }
  if(data) headers['Content-Type']='application/json';
  const response=await fetch(url,{method,headers,body:data?JSON.stringify(data):undefined,credentials:'same-origin'});
  if(!response.ok) {
    const fallback=response.status===404?'対象の備品が見つかりません。':response.status===400?'入力内容を確認してください。':'処理に失敗しました。再試行してください。';
    throw new Error(fallback);
  }
  if(response.status===204)return undefined as T;
  return response.json() as Promise<T>;
}
export const items={
  list:(name='',category='')=>request<Item[]>(base+'?'+new URLSearchParams({name,category})),
  get:(id:string)=>request<Item>(base+'/'+encodeURIComponent(id)),
  create:(data:ItemInput)=>request<Item>(base,'POST',data),
  update:(id:string,data:ItemInput)=>request<Item>(base+'/'+encodeURIComponent(id),'PUT',data),
  remove:(id:number)=>request<void>(base+'/'+id,'DELETE'),
};
