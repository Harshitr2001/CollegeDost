import { Button, Field, Input, NativeSelect } from '@chakra-ui/react';

export const TextField = ({ label, hint, required = true, ...input }) => (
  <Field.Root required={required}>
    <Field.Label>{label}</Field.Label>
    <Input bg="bg.panel" {...input} />
    {hint && <Field.HelperText>{hint}</Field.HelperText>}
  </Field.Root>
);

export const SelectField = ({
  label,
  hint,
  placeholder,
  options,
  ...select
}) => (
  <Field.Root required>
    <Field.Label>{label}</Field.Label>
    <NativeSelect.Root>
      <NativeSelect.Field {...select}>
        <option value="">{placeholder}</option>
        {options.map(option => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </NativeSelect.Field>
      <NativeSelect.Indicator />
    </NativeSelect.Root>
    {hint && <Field.HelperText>{hint}</Field.HelperText>}
  </Field.Root>
);

/**
 * A button that opens the file picker. The input next to it is hidden, because browsers do not let
 * pages style it.
 */
export const FileButton = ({ accept, onPick, children, ...button }) => {
  const handleChange = event => {
    const [file] = event.target.files;
    event.target.value = '';
    if (file) onPick(file);
  };

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        {...button}
        onClick={event => event.currentTarget.nextElementSibling.click()}
      >
        {children}
      </Button>
      <input
        type="file"
        accept={accept}
        onChange={handleChange}
        tabIndex={-1}
        hidden
      />
    </>
  );
};
