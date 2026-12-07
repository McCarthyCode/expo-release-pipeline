import { useRouter, type Href } from 'expo-router';
import { createElement, type MouseEvent } from 'react';

import { DEFAULT_AVATAR, safeImageUrl } from '@/lib/format';

import type {
  AProps,
  BoxProps,
  ButtonProps,
  FieldProps,
  FormProps,
  IconProps,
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

const AUTOCOMPLETE = {
  text: 'username',
  email: 'email',
  password: 'current-password',
  url: 'url',
} as const;

export function Field({
  name,
  type = 'text',
  placeholder,
  value,
  onChangeText,
  disabled,
  rows,
  large = true,
  bare,
  onSubmitEditing,
  autoComplete,
}: FieldProps) {
  const className = large ? 'form-control form-control-lg' : 'form-control';
  const control =
    rows !== undefined ? (
      <textarea
        className={className}
        name={name}
        rows={rows}
        placeholder={placeholder}
        value={value}
        disabled={disabled}
        onChange={(event) => onChangeText(event.target.value)}
      />
    ) : (
      <input
        className={className}
        name={name}
        // Email stays a text input, as in the RealWorld templates, so the
        // server (not the browser) validates it and its errors show.
        type={type === 'password' ? 'password' : 'text'}
        inputMode={type === 'email' ? 'email' : type === 'url' ? 'url' : undefined}
        placeholder={placeholder}
        value={value}
        disabled={disabled}
        autoComplete={autoComplete ?? AUTOCOMPLETE[type]}
        onChange={(event) => onChangeText(event.target.value)}
        onKeyDown={
          onSubmitEditing
            ? (event) => {
                if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  onSubmitEditing();
                }
              }
            : undefined
        }
      />
    );
  return bare ? control : <fieldset className="form-group">{control}</fieldset>;
}

/** An ionicons `<i>`; with `onPress`, a clickable one (as the templates' trash and close icons). */
export function Icon({ className, onPress, label }: IconProps) {
  if (!onPress) {
    return <i className={className} />;
  }
  return (
    <i
      className={className}
      role="button"
      tabIndex={0}
      aria-label={label}
      title={label}
      style={{ cursor: 'pointer' }}
      onClick={onPress}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onPress();
        }
      }}
    />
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

export function Form({ onSubmit, className, children }: FormProps) {
  return (
    <form
      className={className}
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}>
      {children}
    </form>
  );
}
