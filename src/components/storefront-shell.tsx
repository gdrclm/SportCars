'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '@/store/store';
import { StorefrontIcon } from './storefront-icon';
import { StorefrontUI } from './storefront-ui';

const mobileQuery = '(max-width: 760px)';
const telegramName = process.env.NEXT_PUBLIC_SPORTCARS_SELLER_TELEGRAM?.trim().replace(/^@/, '');
const sellerEmail = process.env.NEXT_PUBLIC_SPORTCARS_SELLER_EMAIL?.trim();
const telegram = telegramName && /^[a-z][a-z0-9_]{3,30}[a-z0-9]$/i.test(telegramName) ? telegramName : '';
const email = sellerEmail && /^[^\s@?&#/]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(sellerEmail) ? sellerEmail : '';
const navigation = [
  { href: '/', label: 'Автомобили', icon: 'car' },
  { href: '/accessories/parts', label: 'Запчасти', icon: 'tool' },
  { href: '/accessories/batteries', label: 'Аккумуляторы', icon: 'battery' },
  { href: '/cart', label: 'Корзина', icon: 'cart' },
] as const;

type ContactRequest = {
  key: string;
  title: string;
  model?: string;
  channel?: string;
  text: string;
};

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
  const drafts = useRef(new Map<string, string>());
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [contactRequest, setContactRequest] = useState<ContactRequest>();
  const [requestText, setRequestText] = useState('');
  const [requestStatus, setRequestStatus] = useState('');
  const [contactOpen, setContactOpen] = useState(false);
  const [canShare, setCanShare] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(mobileQuery);
    function closeAtDesktop(event: MediaQueryListEvent) {
      if (!event.matches && drawer.current?.open) drawer.current.close();
    }
    media.addEventListener('change', closeAtDesktop);
    return () => media.removeEventListener('change', closeAtDesktop);
  }, []);

  useEffect(() => {
    const viewport = window.visualViewport;
    const dialog = contact.current;
    if (!contactOpen || !viewport || !dialog) return;

    function positionOverKeyboard() {
      if (!viewport || !dialog || Math.abs(viewport.scale - 1) > .05) return;
      const bottom = Math.max(0, window.innerHeight - viewport.offsetTop - viewport.height);
      dialog.style.setProperty('--contact-bottom', `${bottom}px`);
      dialog.style.setProperty('--contact-height', `${viewport.height}px`);
    }

    positionOverKeyboard();
    viewport.addEventListener('resize', positionOverKeyboard);
    viewport.addEventListener('scroll', positionOverKeyboard);
    return () => {
      viewport.removeEventListener('resize', positionOverKeyboard);
      viewport.removeEventListener('scroll', positionOverKeyboard);
      dialog.style.removeProperty('--contact-bottom');
      dialog.style.removeProperty('--contact-height');
    };
  }, [contactOpen]);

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
    showContact({
      key: `model:${model ?? ''}`,
      title: model ? 'Запрос по модели' : 'Связаться с продавцом',
      model,
      channel,
      text: model
        ? `Здравствуйте! Интересует ${model}. Подскажите, пожалуйста, цену, наличие и условия покупки.`
        : 'Здравствуйте! Хотел бы уточнить информацию о моделях и комплектующих.',
    });
  }

  function openOrderRequest(models: string[]) {
    showContact({
      key: `cart:${JSON.stringify([...models].sort())}`,
      title: 'Заявка на покупку',
      text: [
        'Здравствуйте! Хочу купить следующие модели:',
        ...models.map(model => `• ${model} — 1 шт.`),
        '',
        'Подскажите, пожалуйста, наличие, итоговую стоимость с доставкой и как получить счёт и договор.',
      ].join('\n'),
    });
  }

  function showContact(request: ContactRequest) {
    closeDrawer();
    setContactRequest(request);
    setRequestStatus('');
    setCanShare(typeof navigator.share === 'function');
    setRequestText(drafts.current.get(request.key) ?? request.text);
    contact.current?.showModal();
    setContactOpen(true);
  }

  async function copyRequest() {
    try {
      await navigator.clipboard.writeText(requestText.trim());
      setRequestStatus('Запрос скопирован.');
    } catch {
      message.current?.focus();
      message.current?.select();
      setRequestStatus('Текст выделен. Скопируйте его вручную.');
    }
  }

  async function shareRequest() {
    try {
      await navigator.share({ text: requestText.trim() });
    } catch (error) {
      if (!(error instanceof Error && error.name === 'AbortError')) {
        setRequestStatus('Скопируйте запрос, чтобы отправить его через мессенджер.');
      }
    }
  }

  function closeOnBackdrop(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) event.currentTarget.close();
  }

  const channel = contactRequest?.channel;
  const useTelegram = telegram && (!channel || channel === 'Telegram');
  const useEmail = email && (!channel || channel === 'Почта');
  const draft = encodeURIComponent(requestText.trim());
  const destination = useTelegram
    ? { href: `https://t.me/${telegram}?text=${draft}`, label: 'Открыть Telegram' }
    : useEmail
      ? { href: `mailto:${encodeURIComponent(email).replace('%40', '@')}?subject=${encodeURIComponent(contactRequest?.title ?? 'Запрос SportCars')}&body=${draft}`, label: 'Открыть почту' }
      : null;

  return (
    <StorefrontUI.Provider value={{ searchOpen, openContact, openOrderRequest }}>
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

      <dialog
        className="contact-dialog"
        ref={contact}
        aria-labelledby="contact-title"
        onClick={closeOnBackdrop}
        onClose={() => {
          if (!contact.current?.open) setContactOpen(false);
        }}
      >
        <header className="contact-header">
          <h2 id="contact-title">{contactRequest?.title ?? 'Связаться с продавцом'}</h2>
          {contactRequest?.model && <p className="contact-model">{contactRequest.model}</p>}
          <button autoFocus className="iconbtn dialog-close" type="button" aria-label="Закрыть" onClick={() => contact.current?.close()}>
            <StorefrontIcon name="close" />
          </button>
        </header>
        <div className="contact-body">
          <p className="contact-note">
            {destination
              ? 'Проверьте текст и откройте приложение, чтобы отправить запрос.'
              : channel ? `Контакт для канала «${channel}» пока не указан.` : 'Подготовьте запрос для отправки продавцу в мессенджере.'}
          </p>
          <label htmlFor="contact-message">Сообщение</label>
          <textarea id="contact-message" ref={message} value={requestText} onChange={event => {
            const text = event.target.value;
            if (contactRequest) drafts.current.set(contactRequest.key, text);
            setRequestText(text);
            setRequestStatus('');
          }} />
        </div>
        <div className="contact-footer">
          <div className="contact-actions">
            {destination && requestText.trim() && (
              <a className="primary" href={destination.href} target={useTelegram ? '_blank' : undefined} rel={useTelegram ? 'noreferrer' : undefined}>{destination.label}</a>
            )}
            <button type="button" className={destination ? 'secondary' : 'primary'} aria-label="Скопировать запрос" onClick={copyRequest} disabled={!requestText.trim()}>Скопировать</button>
            {!destination && canShare && <button type="button" className="secondary" onClick={shareRequest} disabled={!requestText.trim()}>Поделиться</button>}
          </div>
          <p className="copy-status" role="status">{requestStatus}</p>
        </div>
      </dialog>
    </StorefrontUI.Provider>
  );
}
