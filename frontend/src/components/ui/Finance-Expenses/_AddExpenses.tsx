import { AreaField, InputField, Text } from '@/components/shared';
import {
  useCreateExpense,
  useUpdateExpense,
} from '@/server-action/api/expense';
import { Icon } from '@iconify/react/dist/iconify.js';
import { FieldApi, useForm } from '@tanstack/react-form';
import { toast } from 'react-toastify';
import { incomeSchema } from '@/(___types)/financeandexpenses/_type-addexpenses';
import { IExpense } from '@/(___types)/_type-expense';

interface AddExpensesProps {
  onclose: () => void;
  isEdit?: boolean;
  initialData?: IExpense | null;
}

export const AddExpenses = ({
  onclose,
  isEdit = false,
  initialData,
}: AddExpensesProps) => {
  console.log(initialData, 'init');
  const { mutateAsync: createExpense } = useCreateExpense();
  const { mutateAsync: updateExpense } = useUpdateExpense();

  const form = useForm({
    defaultValues: {
      expenseCategory: initialData?.expenseCategory || '',
      date: initialData?.date
        ? typeof initialData.date === 'string'
          ? initialData.date.slice(0, 10)
          : initialData.date instanceof Date
            ? initialData.date.toISOString().slice(0, 10)
            : ''
        : '', // Ensure yyyy-mm-dd format
      description: initialData?.description || '',
      amount: initialData?.amount || 0,
      note: initialData?.note || '',
    },
    validators: {
      onChange: incomeSchema as any,
    },
    onSubmit: async ({ value }) => {
      try {
        if (isEdit && initialData?.id) {
          await updateExpense({ id: initialData.id, ...value });
          toast.success('Expense updated successfully!');
        } else {
          await createExpense(value);
          toast.success('Expense added successfully!');
        }
        form.reset(); // Clear form
        onclose(); // Close modal
      } catch (err) {
        toast.error('Failed to submit expense');
      }
    },
  });

  const FieldError = ({ field }: { field: FieldApi<any, any> }) => {
    return field.state.meta.errors.length > 0 ? (
      <div className="min-h-[20px]">
        <span className="text-red text-xs">{field.state.meta.errors[0]}</span>
      </div>
    ) : (
      <div className="min-h-[20px]" />
    );
  };

  return (
    <form
      className="w-full h-full p-6 flex flex-col gap-8 rounded-xl"
      onSubmit={(e) => {
        e.preventDefault();
        form.handleSubmit();
      }}
    >
      <Text variant="grey" size="body-lg-lg">
        {isEdit ? 'Edit Expense' : 'Add New Expense'}
      </Text>

      <div className="flex flex-col gap-2">
        <form.Field name="date">
          {(field) => (
            <div className="flex flex-col">
              <InputField
                label="Date"
                type="date"
                placeholder="Select Date"
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
              />
              <FieldError field={field} />
            </div>
          )}
        </form.Field>

        <form.Field name="expenseCategory">
          {(field) => (
            <div className="flex flex-col">
              <InputField
                label="Category"
                placeholder="Expense Category"
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
              />
              <FieldError field={field} />
            </div>
          )}
        </form.Field>

        <form.Field name="description">
          {(field) => (
            <div className="flex flex-col">
              <AreaField
                label="Description"
                placeholder="Description about the expense"
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
              />
              <FieldError field={field} />
            </div>
          )}
        </form.Field>

        <form.Field name="amount">
          {(field) => (
            <div className="flex flex-col">
              <InputField
                label="Amount"
                type="number"
                placeholder="Rs 200000"
                value={field.state.value}
                onChange={(e) =>
                  field.handleChange(Number(e.target.value) || 0)
                }
              />
              <FieldError field={field} />
            </div>
          )}
        </form.Field>
      </div>

      <button
        type="submit"
        className="items-center gap-1 w-fit py-4 px-2 h-10 bg-[#2275FC] text-white rounded-md flex place-items-center justify-center"
      >
        {isEdit ? 'Update' : 'Submit'}
        <Icon icon="icon-park-outline:right" width="20" height="20" />
      </button>
    </form>
  );
};
