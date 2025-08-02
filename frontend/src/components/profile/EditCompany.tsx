import { useForm } from '@tanstack/react-form';
import { FileWithPreview, InputField, UploadPhotos } from '../shared';
import { ICompany } from '@/(___types)/_type-company';
import { UploadSinglePhoto } from '../shared/UploadSingleFile';
import { useUpdateCompany } from '@/server-action/api/company';
import { toast } from 'react-toastify';

const EditCompany = ({ editData }: { editData: ICompany }) => {
  const { mutateAsync: companyUpdate } = useUpdateCompany();

  const form = useForm({
    defaultValues: {
      name: editData?.name ?? '',
      email: editData?.email ?? '',
      phone: editData?.phone ?? '',
      logo: editData?.logo ?? ({} as FileWithPreview),
      // address: editData?.address ?? '',
      bankQr: editData?.bankQr ?? ([] as FileWithPreview[]),
    },
    onSubmit: async ({ value }) => {
      const formData = new FormData();
      formData.append('name', value?.name);
      formData.append('email', value.email);
      formData.append('phone', value.phone);
      // For logo, check if it's a valid File object

      formData.append('logo', value.logo);

      // For bankQr, ensure each item is a File
      value.bankQr.forEach((item, index) => {
        formData.append(`bankQr`, item);
      });

      try {
        const res = await companyUpdate({
          companyData: formData,
          id: editData?._id ?? '',
        });
        if (res?.data?.success) {
          toast.success('Company updated successfully');
        }
      } catch (error) {
        console.error('Error updating company profile:', error);
      }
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
        <form.Field name="name">
          {(fieldState) => (
            <div className="flex flex-col">
              <InputField
                label="Name"
                type="text"
                placeholder="Enter Name"
                value={fieldState.state.value}
                onChange={(e) => fieldState.handleChange(e.target.value)}
              />
            </div>
          )}
        </form.Field>

        <form.Field name="email">
          {(fieldState) => (
            <div className="flex flex-col">
              <InputField
                label="Email"
                type="email"
                placeholder="Enter Email"
                value={fieldState.state.value}
                onChange={(e) => fieldState.handleChange(e.target.value)}
              />
            </div>
          )}
        </form.Field>

        <form.Field name="phone">
          {(fieldState) => (
            <div className="flex flex-col">
              <InputField
                label="Phone"
                type="text"
                placeholder="Enter Phone"
                value={fieldState.state.value}
                onChange={(e) => fieldState.handleChange(e.target.value)}
              />
            </div>
          )}
        </form.Field>

        {/* <form.Field name="address">
          {(fieldState) => (
            <div className="flex flex-col">
              <InputField
                label="Address"
                type="text"
                placeholder="Enter Address"
                value={fieldState.state.value}
                onChange={(e) => fieldState.handleChange(e.target.value)}
              />
            </div>
          )}
        </form.Field> */}
        <section
          className="flex flex-col gap-4 shadow-sm bg-white border rounded-lg  border-grey-100 p-4"
          id="upload"
        >
          <div className="flex flex-col gap-4 w-full items-start ">
            <form.Field name="logo">
              {(field) => (
                <section>
                  Upload Logo
                  <UploadSinglePhoto
                    value={field.state.value as any}
                    onChange={(files) => field.handleChange(files as any)}
                  />
                </section>
              )}
            </form.Field>
          </div>
        </section>

        <section
          className="flex flex-col gap-4 shadow-sm bg-white border rounded-lg  border-grey-100 p-4"
          id="upload"
        >
          <div className="border-b border-grey-100 pb-2">BankQR</div>

          <form.Field name="bankQr">
            {(field) => (
              <UploadPhotos
                value={field.state.value as any}
                onChange={(files) => field.handleChange(files as any)}
              />
            )}
          </form.Field>
          {/* <UploadPhotos /> */}
        </section>
        <button type="submit" className="bg-blue-500 text-white p-2 rounded">
          Update Company
        </button>
      </form>
    </div>
  );
};

export default EditCompany;
