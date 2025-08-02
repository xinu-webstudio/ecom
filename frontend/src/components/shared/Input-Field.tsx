import React from 'react';
import { Text } from './Text';
import { twMerge } from 'tailwind-merge';

interface InputFieldPropTypes
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  variant?: string;
  inputClassName?: string;
  defaultPadding?: boolean;
  border?: boolean;
  readonly?: boolean;
  error?: string;
  allowDecimals?: boolean; // New prop to enable decimal support
  decimalPlaces?: number; // New prop to limit decimal places
}

// Refactor InputField with React.forwardRef
export const InputField = React.forwardRef<
  HTMLInputElement,
  InputFieldPropTypes
>(
  (
    {
      label,
      placeholder,
      type = 'text',
      required = false,
      border = true,
      readonly = false,
      inputClassName,
      defaultPadding = true,
      error,
      allowDecimals = false, // Default to false
      decimalPlaces, // Optional decimal places limit
      ...other
    },
    ref
  ) => {
    // Determine input type and step for decimal support
    const inputType = allowDecimals ? 'number' : type;
    const step =
      allowDecimals && decimalPlaces
        ? `0.${'1'.padStart(decimalPlaces, '0')}`
        : allowDecimals
          ? 'any'
          : undefined;

    return (
      <div className="flex flex-col gap-2 w-full">
        <label className="flex gap-1">
          <Text variant="grey-600" size="body-sm-lg">
            {label}
          </Text>
          {required && <span className="text-red">*</span>}
        </label>

        <input
          ref={ref}
          type={inputType}
          placeholder={placeholder}
          step={step} // Add step for decimal precision
          className={twMerge(
            `${border && 'border'} ${error ? 'border-red-500' : 'border-grey-200'} 
            ${defaultPadding && 'py-3 px-4'} rounded 
            ${readonly ? 'placeholder:text-black cursor-auto' : 'text-black'} 
            outline-none w-full ${inputClassName}`
          )}
          readOnly={readonly}
          {...other}
        />

        {error && <span className="text-sm text-red-500">{error}</span>}
      </div>
    );
  }
);

// Add displayName for better debugging in devtools
InputField.displayName = 'InputField';
