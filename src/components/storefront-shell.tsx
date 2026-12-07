'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '@/store/store';
import { StorefrontIcon } from './storefront-icon';
import { StorefrontUI } from './storefront-ui';

const mobileQuery = '(max-width: 760px)';
const navigation = [
  { href: '/', label: 'Автомобили', icon: 'car' },
  { href: '/accessories/parts', label: 'Запчасти', icon: 'tool' },
  { href: '/accessories/batteries', label: 'Аккумуляторы', icon: 'battery' },
  { href: '/cart', label: 'Корзина', icon: 'cart' },
] as const;

function Navigation({ pathname, onNavigate, onContact }: {
  pathname: string;
  onNavigate: () => void;
  onContact: () => void;
}) {
  return (
    <>
      <div className="sidebar-heading eyebrow">Навигация</div>
      <nav className="storefront-nav" aria-label="Основная навигация">
        {navigation.map(({ href, label, icon }) => {
          const active = pathname === href || (href === '/' && pathname.startsWith('/cars/'));
          return (
            <Link
              key={href}
              href={href}
              className={active ? 'active' : undefined}
              aria-current={pathname === href ? 'page' : undefined}
              onClick={onNavigate}
            >
              <StorefrontIcon name={icon} />
              {label}
            </Link>
          );
        })}
        <button type="button" onClick={onContact}><StorefrontIcon name="mail" />Контакты</button>
      </nav>
      <div className="sidebar-bottom">
        <strong>REDLINE MOTORSPORT</strong>
        Радиоуправляемые автомобили и комплектующие.
      </div>
    </>
  );
}

export function StorefrontShell({ children }: { children: ReactNode }) {
  const count = useSelector((state: RootState) => state.cart.ids.length);
  const pathname = usePathname();
  const router = useRouter();
  const drawer = useRef<HTMLDialogElement>(null);
  const contact = useRef<HTMLDialogElement>(null);
  const message = useRef<HTMLTextAreaElement>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [contactModel, setContactModel] = useState('');
  const [contactChannel, setContactChannel] = useState('');
  const [requestText, setRequestText] = useState('');
  const [copyStatus, setCopyStatus] = useState('');

  useEffect(() => {
    const media = window.matchMedia(mobileQuery);
    function closeAtDesktop(event: MediaQueryListEvent) {
      if (!event.matches && drawer.current?.open) drawer.current.close();
    }
    media.addEventListener('change', closeAtDesktop);
    return () => media.removeEventListener('change', closeAtDesktop);
  }, []);

  function closeDrawer() {
    if (drawer.current?.open) drawer.current.close();
    setDrawerOpen(false);
  }

  function followLink() {
    closeDrawer();
    setSearchOpen(false);
  }

  function openDrawer() {
    drawer.current?.showModal();
    setDrawerOpen(true);
  }

  function openSearch() {
    if (pathname !== '/') {
      setSearchOpen(true);
      router.push('/');
      return;
    }
    if (searchOpen && window.matchMedia(mobileQuery).matches) {
      setSearchOpen(false);
      return;
    }
    setSearchOpen(true);
    window.requestAnimationFrame(() => document.getElementById('catalog-search')?.focus());
  }

  function openContact(model?: string, channel?: string) {
    closeDrawer();
    setContactModel(model ?? '');
    setContactChannel(channel ?? '');
    setCopyStatus('');
    setRequestText(model
      ? `Здравствуйте! Интересует ${model}. Подскажите, пожалуйста, цену, наличие и условия покупки.`
      : 'Здравствуйте! Хотел бы уточнить информацию о моделях Ghost Rabbit и комплектующих.');
    contact.current?.showModal();
  }

  async function copyRequest() {
    try {
      await navigator.clipboard.writeText(requestText);
      setCopyStatus('Запрос скопирован.');
    } catch {
      message.current?.focus();
      message.current?.select();
      setCopyStatus('Текст выделен. Скопируйте его вручную.');
    }
  }

  function closeOnBackdrop(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) event.currentTarget.close();
  }

  return (
    <StorefrontUI.Provider value={{ searchOpen, openContact }}>
      <header className="top">
        <button
          type="button"
          className="iconbtn mobile-menu"
          aria-label="Открыть меню"
          aria-controls="storefront-menu"
          aria-expanded={drawerOpen}
          onClick={openDrawer}
        >
          <StorefrontIcon name="menu" />
        </button>
        <Link href="/" className="brand" aria-label="REDLINE MOTORSPORT, каталог" onClick={followLink}>
          <strong>REDLINE</strong>
          <small>MOTORSPORT</small>
        </Link>
        <div className="top-center">RC MODELS / PARTS / EQUIPMENT</div>
        <div className="top-actions">
          <button type="button" className="iconbtn" aria-label="Поиск и фильтры" aria-expanded={searchOpen && pathname === '/'} aria-controls={pathname === '/' ? 'catalog-toolbar' : undefined} onClick={openSearch}>
            <StorefrontIcon name="search" />
          </button>
          <Link href="/cart" className="iconbtn" aria-label={count ? `Корзина, товаров: ${count}` : 'Корзина'} onClick={followLink}>
            <StorefrontIcon name="cart" />
            {count > 0 && <span className="count" aria-hidden="true">{count}</span>}
          </Link>
          <button type="button" className="iconbtn desktop-contact" aria-label="Связаться" onClick={() => openContact()}>
            <StorefrontIcon name="mail" />
          </button>
        </div>
      </header>

      <div className="storefront-layout">
        <aside className="sidebar">
          <Navigation pathname={pathname} onNavigate={followLink} onContact={() => openContact()} />
        </aside>
        <main className="main">
          {children}
          <footer className="footer">
            <span>© REDLINE MOTORSPORT · Демо 2026</span>
            <div className="socials">
              <button type="button" aria-label="Telegram" onClick={() => openContact(undefined, 'Telegram')}><StorefrontIcon name="send" /></button>
              <Link href="/cars/ghost-rabbit-gr1#video" aria-label="Видео" onClick={followLink}><StorefrontIcon name="play" /></Link>
              <button type="button" aria-label="Почта" onClick={() => openContact(undefined, 'Почта')}><StorefrontIcon name="mail" /></button>
              <button type="button" aria-label="Телефон" onClick={() => openContact(undefined, 'Телефон')}><StorefrontIcon name="phone" /></button>
            </div>
          </footer>
        </main>
      </div>

      <dialog id="storefront-menu" className="drawer" ref={drawer} aria-label="Меню" onClose={() => {
        if (!drawer.current?.open) setDrawerOpen(false);
      }} onClick={closeOnBackdrop}>
        <div className="drawer-body">
          <button className="iconbtn drawer-close" type="button" aria-label="Закрыть меню" onClick={closeDrawer}>
            <StorefrontIcon name="close" />
          </button>
          <Navigation pathname={pathname} onNavigate={followLink} onContact={() => openContact()} />
        </div>
      </dialog>

      <dialog className="contact-dialog" ref={contact} aria-labelledby="contact-title" onClick={closeOnBackdrop}>
        <div className="contact-body">
          <button className="iconbtn dialog-close" type="button" aria-label="Закрыть" onClick={() => contact.current?.close()}>
            <StorefrontIcon name="close" />
          </button>
          <p className="eyebrow">REDLINE / Связь</p>
          <h2 id="contact-title">{contactModel ? 'Запрос по модели' : 'Контакты'}</h2>
          {contactModel && <p>{contactModel}</p>}
          <p>{contactChannel ? `Канал «${contactChannel}» пока не подключён.` : 'Каналы связи с продавцом пока не указаны.'}</p>
          <label htmlFor="contact-message">Текст запроса</label>
          <textarea id="contact-message" ref={message} value={requestText} onChange={event => {
            setRequestText(event.target.value);
            setCopyStatus('');
          }} />
          <button type="button" className="primary" onClick={copyRequest}>Скопировать запрос</button>
          <span className="copy-status" role="status">{copyStatus}</span>
        </div>
      </dialog>
    </StorefrontUI.Provider>
  );
}
