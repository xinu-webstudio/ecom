import { useUpdateUser } from '@/server-action/api/user';
import { useForm } from '@tanstack/react-form';
import { InputField } from '../shared';
import { Icon } from '@iconify/react/dist/iconify.js';

type Props = {
  editData: any;
};

const EditProfile = ({ editData }: Props) => {
  const { mutateAsync: updateUserProfile } = useUpdateUser();

  const form = useForm({
    defaultValues: {
      name: editData?.name ?? '',
      email: editData?.email ?? '',
      dob: editData?.dob ?? '',
      gender: editData?.gender ?? '',
      address: editData?.address ?? '',
      phone: editData?.phone ?? '',
    },
    onSubmit: async ({ value }) => {
      const form = new FormData();

      form.append('name', value.name);
      form.append('email', value.email);
      form.append('dob', value.dob);
      form.append('gender', value.gender);
      form.append('phone', value.phone);

      try {
        const res = await updateUserProfile({
          userData: form,
        });
        localStorage.setItem('user', JSON.stringify(value));
      } catch (error) {}
    },
  });
  return (
    <div className="flex flex-col gap-6 w-full h-[40rem] overflow-scroll">
      <form
        className="flex flex-col gap-6 w-full"
        onSubmit={(e) => {
          e.preventDefault();
          form.handleSubmit();
        }}
      >
        <div className="">
          <form.Field name="name">
            {(field) => (
              <div className="flex flex-col">
                <InputField
                  label="Name"
                  type=""
                  placeholder="Edit Name"
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                />
              </div>
            )}
          </form.Field>
          <form.Field name="email">
            {(field) => (
              <div className="flex flex-col">
                <InputField
                  label="Email"
                  type=""
                  placeholder="Edit Email"
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                />
              </div>
            )}
          </form.Field>
          <form.Field name="dob">
            {(field) => (
              <div className="flex flex-col">
                <InputField
                  label="DOB"
                  type="date"
                  placeholder="Edit DOB"
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                />
              </div>
            )}
          </form.Field>
          <form.Field name="gender">
            {(field) => (
              <div className="flex flex-col">
                <InputField
                  label="Gender"
                  type=""
                  placeholder="Edit Gender"
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                />
              </div>
            )}
          </form.Field>
          <form.Field name="phone">
            {(field) => (
              <div className="flex flex-col">
                <InputField
                  label="Phone"
                  type=""
                  placeholder="Edit Phone"
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                />
              </div>
            )}
          </form.Field>
        </div>

        <button className="items-center gap-1 w-fit py-4 px-2 h-10 bg-[#2275FC] text-white rounded-md flex place-items-center justify-center">
          Submit
          <Icon icon="icon-park-outline:right" width="20" height="20" />
        </button>
      </form>
    </div>
  );
};

export default EditProfile;
