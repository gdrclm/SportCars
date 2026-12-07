import type {Metadata} from 'next';import {StoreProvider} from '@/store/provider';import {Header} from '@/components/header';import './globals.css';
export const metadata:Metadata={title:'SPORTCARS — радиоуправляемые внедорожники',description:'Каталог радиоуправляемых моделей Ghost Rabbit в масштабе 1:5'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="ru"><body><StoreProvider><Header/><main>{children}</main><footer className="footer">SPORTCARS · Демонстрационная версия</footer></StoreProvider></body></html>;}
