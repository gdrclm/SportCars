'use client';
import {Provider} from 'react-redux';
import {useEffect,useRef} from 'react';
import {createStore,hydrateCart,RootState} from './store';
export function StoreProvider({children}:{children:React.ReactNode}){
 const ref=useRef<ReturnType<typeof createStore>|null>(null);
 if(!ref.current)ref.current=createStore();
 useEffect(()=>{
  const store=ref.current!;
  try{const saved=JSON.parse(localStorage.getItem('sportcars-cart')||'[]');if(Array.isArray(saved))store.dispatch(hydrateCart(saved.filter((x):x is string=>typeof x==='string')));}catch{}
  const unsubscribe=store.subscribe(()=>{
   try {
    const state:RootState=store.getState();
    localStorage.setItem('sportcars-cart',JSON.stringify(state.cart.ids));
   } catch {
    // Keep the cart usable when this browser blocks storage.
   }
  });
  return unsubscribe;
 },[]);
 return <Provider store={ref.current}>{children}</Provider>;
}
