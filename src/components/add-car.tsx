'use client';
import {useDispatch} from 'react-redux';import {useRouter} from 'next/navigation';import {addCar} from '@/store/store';
export function AddCar({id}:{id:string}){const dispatch=useDispatch();const router=useRouter();return <button className="primary" onClick={()=>{dispatch(addCar(id));router.push('/cart');}}>КУПИТЬ / В КОРЗИНУ</button>}
