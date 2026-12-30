import type {Item} from '../types/item';
export function DeleteConfirm({item,busy,onCancel,onConfirm}:{item:Item;busy:boolean;onCancel:()=>void;onConfirm:()=>void}){
  return <section className="confirm panel" role="alertdialog" aria-labelledby="delete-title" aria-describedby="delete-description">
    <h2 id="delete-title">削除の確認</h2><p id="delete-description">「{item.name}」を削除しますか？</p>
    <div className="actions"><button className="secondary" autoFocus disabled={busy} onClick={onCancel}>キャンセル</button><button className="danger" disabled={busy} onClick={onConfirm}>{busy?'削除中…':'削除する'}</button></div>
  </section>;
}
