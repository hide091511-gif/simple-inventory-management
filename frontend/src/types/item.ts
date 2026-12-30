export type ItemInput = { name:string; category:string; quantity:number; location:string; memo:string|null };
export type Item = ItemInput & { item_id:number };
