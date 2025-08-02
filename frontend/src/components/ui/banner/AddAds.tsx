import { FileWithPreview, InputField, Text } from '@/components/shared';
import { UploadSinglePhoto } from '@/components/shared/UploadSingleFile';

import { useCreateBanner } from '@/server-action/api/banner';
import { useUpdateBanner } from '@/server-action/api/expense-category';
import { FieldApi, useForm } from '@tanstack/react-form';
import { useEffect } from 'react';

const FieldError = ({ field }: { field: FieldApi<any, any> }) => {
  if (field.state.meta.errors.length > 0) {
    return (
      <div className="min-h-[20px]">
        <span className="text-red text-xs">{field.state.meta.errors[0]}</span>
      </div>
    );
  }
};

export const AddAds = ({
  editData,
  onClose,
}: {
  editData?: any;
  onClose: any;
}) => {
  const { mutateAsync: createAdvertisement } = useCreateBanner();
  const { mutateAsync: updateAdvertisement } = useUpdateBanner();

  const form = useForm({
    defaultValues: {
      title: editData?.title ?? '',
      description: editData?.description ?? '',
      timer: editData?.timer ?? '',
      logo: editData?.image ?? ({} as FileWithPreview),
      mobileLogo: editData?.mobImage ?? ({} as FileWithPreview),
      priority: editData?.priority ?? 0,
      selectedCategory: '',
    },

    onSubmit: async ({ value }) => {
      console.log(value.selectedCategory);
      const location = ['homepage'];
      const formData = new FormData();
      formData.append('title', value.title);
      formData.append('description', value.description);

      location.forEach((loc, index) =>
        formData.append(`locations[${index}]`, loc)
      );
      formData.append('timer', value.timer);
      formData.append('type', 'ads');
      formData.append('mobImage', value.mobileLogo);
      formData.append('image', value.logo);

      // for (const [key, val] of formData.entries()) {
      //   console.log(key, val);
      // }
      try {
        if (editData?._id) {
          const res = await updateAdvertisement({
            id: editData._id,
            bannerData: formData,
          });
          if (res?.data?.success) {
            onClose(false);
            form.reset();
          }
        } else {
          const res = await createAdvertisement(formData);
          if (res?.data?.success) {
            onClose(false);
            form.reset();
          }
        }
      } catch (error) {
        console.error('API Error:', error);
      }
    },
  });

  useEffect(() => {
    form.reset();
  }, [editData]);

  return (
    <div className="flex flex-col gap-6 w-full h-[40rem] p-8 overflow-scroll">
      <h1 className="text-xl font-semibold">
        {editData ? 'Edit' : 'Add'} Advertisement
      </h1>
      <form
        className="flex flex-col gap-6 w-full"
        onSubmit={(e) => {
          e.preventDefault();
          form.handleSubmit();
        }}
      >
        <div className="flex flex-col gap-4 ">
          <form.Field name="title">
            {(field) => (
              <div className="flex flex-col">
                <InputField
                  label="Advertisement Title"
                  placeholder="Enter Title"
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  className="w-full h-10 border-[#555] border rounded-sm px-4 placeholder:text-[#555] focus:outline-none"
                />
                <FieldError field={field} />
              </div>
            )}
          </form.Field>
        </div>

        <div className="flex flex-col gap-4 ">
          <form.Field name="description">
            {(field) => (
              <div className="flex flex-col">
                <InputField
                  label="Advertisement Description"
                  placeholder="Enter Description"
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  className="w-full h-10 border-[#555] border rounded-sm px-4 placeholder:text-[#555] focus:outline-none"
                />
                <FieldError field={field} />
              </div>
            )}
          </form.Field>
        </div>

        <div className="flex flex-col gap-4 ">
          <form.Field name="timer">
            {(field) => (
              <div className="flex flex-col">
                <InputField
                  label="Advertisement Timer"
                  placeholder="Enter Timer"
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  type="number"
                  className="w-full h-10 border-[#555] border rounded-sm px-4 placeholder:text-[#555] focus:outline-none"
                />
                <FieldError field={field} />
              </div>
            )}
          </form.Field>
        </div>

        <div className="flex flex-col gap-4 w-full items-start ">
          <form.Field name="logo">
            {(field) => (
              <section>
                <Text variant="grey-600" size="body-sm-lg">
                  {editData ? 'Edit' : 'Add'} Advertisement Image
                </Text>
                <UploadSinglePhoto
                  value={field.state.value as any}
                  onChange={(files) => field.handleChange(files as any)}
                />
                <FieldError field={field} />
              </section>
            )}
          </form.Field>
        </div>

        <div className="flex flex-col gap-4 w-full items-start ">
          <form.Field name="mobileLogo">
            {(field) => (
              <section>
                <Text variant="grey-600" size="body-sm-lg">
                  {!editData ? 'Add' : 'Edit'} Mobile Advertisement Image
                </Text>
                <UploadSinglePhoto
                  value={field.state.value as any}
                  onChange={(files) => field.handleChange(files as any)}
                />
                <FieldError field={field} />
              </section>
            )}
          </form.Field>
        </div>
        <div className="w-fit h-fit">
          <button className="bg-[#2275FC] text-white py-2 px-6 rounded text-center">
            {editData ? 'Edit' : 'Add'} Advertisement
          </button>
        </div>
      </form>
    </div>
  );
};
