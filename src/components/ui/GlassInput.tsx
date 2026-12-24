import React from 'react';

interface BaseFieldProps {
  label?: string;
  helperText?: string;
  errorText?: string;
  dark?: boolean;
  containerClassName?: string;
}

export interface GlassInputProps
  extends React.InputHTMLAttributes<HTMLInputElement>,
    BaseFieldProps {
  leadingIcon?: string;
}

export const GlassInput: React.FC<GlassInputProps> = ({
  label,
  helperText,
  errorText,
  dark = false,
  leadingIcon,
  containerClassName = '',
  className = '',
  ...rest
}) => {
  return (
    <label className={`flex flex-col gap-1 min-w-0 ${containerClassName}`}>
      {label && (
        <span
          className={`font-label text-[11.5px] font-medium ${
            dark ? 'text-dark-on-surface-variant' : 'text-[#221C18]'
          }`}
        >
          {label}
        </span>
      )}
      <div className="relative min-w-0">
        {leadingIcon && (
          <span
            className={`material-symbols-outlined text-[17px] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none ${
              dark ? 'text-dark-on-surface-variant' : 'text-[#7A7168]'
            }`}
            aria-hidden="true"
          >
            {leadingIcon}
          </span>
        )}
        <input
          className={`${dark ? 'glass-input-dark' : 'glass-input'} ${
            leadingIcon ? 'pl-9 pr-3' : 'px-3'
          } py-2 font-body text-[13px] ${errorText ? 'border-error focus:border-error' : ''} ${className}`}
          {...rest}
        />
      </div>
      {errorText && <span className="font-body text-[11.5px] text-error">{errorText}</span>}
      {!errorText && helperText && (
        <span
          className={`font-body text-[11.5px] ${
            dark ? 'text-dark-on-surface-variant' : 'text-[#625B54]'
          }`}
        >
          {helperText}
        </span>
      )}
    </label>
  );
};

export interface GlassSelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement>,
    BaseFieldProps {}

export const GlassSelect: React.FC<GlassSelectProps> = ({
  label,
  helperText,
  errorText,
  dark = false,
  containerClassName = '',
  className = '',
  children,
  ...rest
}) => {
  return (
    <label className={`flex flex-col gap-1 min-w-0 ${containerClassName}`}>
      {label && (
        <span
          className={`font-label text-[11.5px] font-medium ${
            dark ? 'text-dark-on-surface-variant' : 'text-[#221C18]'
          }`}
        >
          {label}
        </span>
      )}
      <select
        className={`${dark ? 'glass-input-dark' : 'glass-input'} px-3 py-2 font-body text-[13px] ${
          errorText ? 'border-error' : ''
        } ${className}`}
        {...rest}
      >
        {children}
      </select>
      {errorText && <span className="font-body text-[11.5px] text-error">{errorText}</span>}
      {!errorText && helperText && (
        <span
          className={`font-body text-[11.5px] ${
            dark ? 'text-dark-on-surface-variant' : 'text-[#625B54]'
          }`}
        >
          {helperText}
        </span>
      )}
    </label>
  );
};

export interface GlassTextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement>,
    BaseFieldProps {}

export const GlassTextarea: React.FC<GlassTextareaProps> = ({
  label,
  helperText,
  errorText,
  dark = false,
  containerClassName = '',
  className = '',
  ...rest
}) => {
  return (
    <label className={`flex flex-col gap-1 min-w-0 ${containerClassName}`}>
      {label && (
        <span
          className={`font-label text-[11.5px] font-medium ${
            dark ? 'text-dark-on-surface-variant' : 'text-[#221C18]'
          }`}
        >
          {label}
        </span>
      )}
      <textarea
        className={`${dark ? 'glass-input-dark' : 'glass-input'} px-3 py-2 font-body text-[13px] min-h-[84px] ${
          errorText ? 'border-error' : ''
        } ${className}`}
        {...rest}
      />
      {errorText && <span className="font-body text-[11.5px] text-error">{errorText}</span>}
      {!errorText && helperText && (
        <span
          className={`font-body text-[11.5px] ${
            dark ? 'text-dark-on-surface-variant' : 'text-[#625B54]'
          }`}
        >
          {helperText}
        </span>
      )}
    </label>
  );
};
