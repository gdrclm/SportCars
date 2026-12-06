'use client';
import Link from 'next/link';
import {useSelector} from 'react-redux';
import type {RootState} from '@/store/store';
export function Header(){const count=useSelector((s:RootState)=>s.cart.ids.length);
return <header className="header"><div className="header-inner"><Link href="/" className="menu-logo"><span>SPORTCARS</span><small>MOTORSPORT</small></Link><nav><Link href="/">АВТОМОБИЛИ</Link><Link href="/cart" aria-label="Корзина">КОРЗИНА <b>{count}</b></Link></nav></div></header>;}
