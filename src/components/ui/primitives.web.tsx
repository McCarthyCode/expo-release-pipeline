import { useRouter, type Href } from 'expo-router';
import { createElement, type MouseEvent } from 'react';

import { DEFAULT_AVATAR, safeImageUrl } from '@/lib/format';

import type {
  AProps,
  BoxProps,
  ButtonProps,
  FieldProps,
  FormProps,
  ImgProps,
  PageProps,
  TxtProps,
} from './types';

export function Box({ tag = 'div', className, children }: BoxProps) {
  return createElement(tag, { className }, children);
}

export function Page({ className, children }: PageProps) {
  return <div className={className}>{children}</div>;
}

export function Txt({ tag = 'span', className, children }: TxtProps) {
  return createElement(tag, { className }, children);
}

/** A real `<a href>` that navigates in-app on a plain left click. */
export function A({ href, className, children }: AProps) {
  const router = useRouter();
  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    event.preventDefault();
    router.push(href as Href);
  };
  return (
    <a href={href} className={className} onClick={onClick}>
      {children}
    </a>
  );
}

/** An `<img>`; a missing or non-http(s) source shows the default avatar. */
export function Img({ src, className }: ImgProps) {
  return <img src={safeImageUrl(src) ?? DEFAULT_AVATAR} className={className} alt="" />;
}

export function Field({
  name,
  type = 'text',
  placeholder,
  value,
  onChangeText,
  disabled,
}: FieldProps) {
  return (
    <fieldset className="form-group">
      <input
        className="form-control form-control-lg"
        name={name}
        // Email stays a text input, as in the RealWorld templates, so the
        // server (not the browser) validates it and its errors show.
        type={type === 'password' ? 'password' : 'text'}
        inputMode={type === 'email' ? 'email' : undefined}
        placeholder={placeholder}
        value={value}
        disabled={disabled}
        autoComplete={
          type === 'password' ? 'current-password' : type === 'email' ? 'email' : 'username'
        }
        onChange={(event) => onChangeText(event.target.value)}
      />
    </fieldset>
  );
}

export function Button({ type = 'button', className, onPress, disabled, children }: ButtonProps) {
  return (
    <button
      type={type}
      className={className}
      disabled={disabled}
      onClick={type === 'submit' ? undefined : onPress}>
      {children}
    </button>
  );
}

export function Form({ onSubmit, children }: FormProps) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}>
      {children}
    </form>
  );
}
