import { configureStore, createSlice, PayloadAction } from '@reduxjs/toolkit';
type CartState = { ids: string[] };
const cartSlice=createSlice({name:'cart',initialState:{ids:[]} as CartState,reducers:{
  addCar(state,action:PayloadAction<string>){if(!state.ids.includes(action.payload)) state.ids.push(action.payload);},
  removeCar(state,action:PayloadAction<string>){state.ids=state.ids.filter(id=>id!==action.payload);},
  hydrateCart(state,action:PayloadAction<string[]>){state.ids=[...new Set(action.payload)].slice(0,4);},
  clearCart(state){state.ids=[];}
}});
export const {addCar,removeCar,hydrateCart,clearCart}=cartSlice.actions;
export const createStore=()=>configureStore({reducer:{cart:cartSlice.reducer}});
export type AppStore=ReturnType<typeof createStore>;
export type RootState=ReturnType<AppStore['getState']>;
export type AppDispatch=AppStore['dispatch'];
