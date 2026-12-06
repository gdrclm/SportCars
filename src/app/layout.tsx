import type {Metadata} from 'next';import {StoreProvider} from '@/store/provider';import {Header} from '@/components/header';import './globals.css';
export const metadata:Metadata={title:'SPORTCARS — гоночные автомобили',description:'Спортивные автомобили в наличии и под заказ'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="ru"><body><StoreProvider><Header/><main>{children}</main><footer className="footer">SPORTCARS · Демонстрационная версия. Договоры и платежи не подключены.</footer></StoreProvider></body></html>;}
