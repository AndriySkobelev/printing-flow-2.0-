import { lazy, Suspense, useState, type ComponentProps, type ComponentType } from 'react';
import { createFormHook, createFormHookContexts } from '@tanstack/react-form';
import { cn } from '@/lib/utils';

// Each field waits for its own chunk in a placeholder of its size, so a form
// never suspends the page around it. Once the chunk is in, the field renders
// directly: React.lazy would still suspend for a tick on its first render and
// flash the placeholder, which makes a freshly opened dialog jump in height.
const lazyField = <T extends ComponentType<any>>(load: () => Promise<{ default: T }>, height = 'h-9.5') => {
  let Loaded: T | null = null;
  let loading: Promise<{ default: T }> | null = null;
  const preload = () => (loading ??= load().then(m => { Loaded = m.default; return m; }));
  const Field = lazy(preload);

  const LazyField = (props: ComponentProps<T>) => {
    // Decided once per mount: switching a mounted field from the lazy path to
    // the direct one would remount it and drop focus mid-typing.
    const [Direct] = useState(() => Loaded as ComponentType<any> | null);
    if (Direct) return <Direct {...props} />;
    return (
      <Suspense
        fallback={
          <div className={cn('flex w-full flex-col gap-1', props.className)}>
            {props.label ? <div className="ml-2 text-sm text-transparent">{props.label}</div> : null}
            <div className={`${height} w-full animate-pulse rounded-md bg-muted/50`} />
          </div>
        }
      >
        <Field {...props} />
      </Suspense>
    );
  };

  return Object.assign(LazyField, { preload });
};

const FormTextField = lazyField(() => import('./text-field'));
const FormSelect = lazyField(() => import('./select/form-select'));
const FormAsyncSelect = lazyField(() => import('./select/async-select'));
const FormCreatableSelect = lazyField(() => import('./select/creatable-select'));
const FormButton = lazyField(() => import('./from-button'));
const InputDate = lazyField(() => import('./input-date'));
const TextAreaField = lazyField(() => import('./text-area'), 'h-20');
const FormInputNumber = lazyField(() => import('./input-number'));
const FormTextNumberField = lazyField(() => import('./text-number'));
const FormAsyncTextField = lazyField(() => import('./async-text-filed'));
const FormChipSelect = lazyField(() => import('./chip-select'), 'h-8');
export const { fieldContext, formContext, useFieldContext, useFormContext } = createFormHookContexts();

const fieldComponents = {
  InputDate,
  FormSelect,
  FormTextField,
  FormAsyncSelect,
  TextAreaField,
  FormCreatableSelect,
  FormInputNumber,
  FormTextNumberField,
  FormAsyncTextField,
  FormChipSelect,
};

// For forms that open in a dialog: load their fields ahead, so the dialog
// opens at its final size.
export const preloadFormFields = (names: Array<keyof typeof fieldComponents>) => {
  names.forEach(name => fieldComponents[name].preload());
};

export const { useAppForm } = createFormHook({
  fieldContext,
  formContext,
  fieldComponents,
  formComponents: {
    FormButton
  },
})
