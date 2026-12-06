'use client';
import Link from 'next/link';import Image from 'next/image';import {useDispatch} from 'react-redux';import {addCar} from '@/store/store';import type {Car} from '@/lib/catalog';
export function CarCard({car}:{car:Car}){const dispatch=useDispatch();return <article className="car-card"><Link href={`/cars/${car.slug}`} className="car-card-link"><Image src={car.image} alt={car.name} width={760} height={520} className="car-photo"/><h2>{car.name}</h2></Link><button className="primary" onClick={()=>dispatch(addCar(car.id))}>КУПИТЬ</button></article>;}
