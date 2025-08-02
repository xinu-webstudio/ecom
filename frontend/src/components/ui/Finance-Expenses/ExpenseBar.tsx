import { HeaderOptions, InputField, Modal, Text } from '@/components/shared';
import { useOutsideClick } from '@/hooks/UseOutsideClick';
import { useState } from 'react';
import { AddExpenses } from './_AddExpenses';
import { useForm } from '@tanstack/react-form';
import { useCreateExpenseCategory } from '@/server-action/api/expense-category';

export const ExpenseBar = () => {
  const [_setpoints, _setaddpoints] = useState(false);
  // const [addCategory, setaddCategory] = useState(false);
  const _assignRef = useOutsideClick(() => _setaddpoints(false));
  // const _categoryRef = useOutsideClick(() => setaddCategory(false));

  const { mutateAsync: createExpenseCategory } = useCreateExpenseCategory();

  const form = useForm({
    defaultValues: {
      name: '',
    },
    onSubmit: async (value) => {
      const res = await createExpenseCategory({ name: value.value.name });
      if (res.data) {
        // setaddCategory(false);
      }
    },
  });

  return (
    <div>
      <section className="flex place-items-center justify-end gap-3">
        <HeaderOptions
          secondButtonIcon="ic:baseline-plus"
          secondButtonTitle="Add Expenses"
          secondButtonBGColor="primary-blue"
          showSecondButton
          
          onSecondButtonOnClick={() => _setaddpoints(true)}
        />
        {/* <button
          className="bg-blue-600 p-3 rounded-md text-white"
          onClick={() => setaddCategory(true)}
        >
          Add Expense Category
        </button> */}
      </section>
      {_setpoints && (
        <Modal ref={_assignRef} classname="w-[30%]">
          <AddExpenses onclose={() => _setaddpoints(false)} />
        </Modal>
      )}
      {/* {addCategory && (
        <Modal ref={_categoryRef}>
          <form
            className="w-full h-full p-6 flex flex-col gap-8 rounded-xl"
            onSubmit={(e) => {
              e.preventDefault();
              form.handleSubmit();
            }}
          >
            <Text variant="grey" size="body-lg-lg">
              Add New Expenses Category
            </Text>

            <div className="flex flex-col gap-2">
              <form.Field name="name">
                {(field) => (
                  <div className="flex flex-col">
                    <InputField
                      label="Category"
                      type="text"
                      placeholder="Select category name"
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                    />
                  </div>
                )}
              </form.Field>
            </div>

            <button
              className="w-[25%] p-2 rounded-md bg-primary-blue text-white"
              type="submit"
            >
              Create
            </button>
          </form>
        </Modal>
      )} */}
    </div>
  );
};
