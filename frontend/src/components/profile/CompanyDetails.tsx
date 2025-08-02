import { ICompany } from '@/(___types)/_type-company';
import { useState } from 'react';
import ImageModal from '../shared/ImageModal';

const CompanyDetails = ({ companyProfile }: { companyProfile: ICompany }) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [modal, setModal] = useState(true);
  return (
    <div className="space-y-6 border shadow-sm rounded-md px-3 py-4 border-gray-400">
      <h2 className="text-lg font-bold">Company Details</h2>

      {/* Grid for Company Information */}
      <div className="flex flex-col gap-2">
        <div className="grid border rounded-md p-2 md:grid-cols-4 gap-4">
          {/* Display Each Field Separately */}
          <DetailItem label="Name" value={companyProfile.name} />
          <DetailItem label="Email" value={companyProfile.email} />
          <DetailItem label="Phone" value={companyProfile.phone} />
          <DetailItem label="Address" value={companyProfile.address} />
        </div>
        <div className="flex gap-4 border p-2 rounded-sm">
          <div className="">
            <p className="font-semibold pb-1">Bank Qr</p>
            <div className="h-32 flex">
              {companyProfile?.bankQr?.map((qr, index) => (
                <img
                  key={index}
                  src={`https://api-bhansa.webstudiomatrix.com/${qr}`}
                  alt={`Bank QR Code ${index + 1}`}
                  className="w-full h-full object-contain"
                  onClick={() =>
                    setSelectedImage(
                      `https://api-bhansa.webstudiomatrix.com/${qr}`
                    )
                  }
                />
              ))}
            </div>
          </div>
          <div className="">
            {companyProfile?.logo && (
              <div className="flex flex-col items-center">
                <p className="font-semibold whitespace-nowrap pb-1">
                  Company Logo
                </p>
                <img
                  src={`https://api-bhansa.webstudiomatrix.com/${companyProfile.logo}`}
                  alt="Company Logo"
                  className="w-32 h-32 border border-gray-300 rounded-md"
                  onClick={() =>
                    setSelectedImage(
                      `https://api-bhansa.webstudiomatrix.com/${companyProfile.logo}`
                    )
                  }
                />
              </div>
            )}
          </div>
        </div>
      </div>
      <ImageModal
        selectedImage={selectedImage}
        onClose={() => setSelectedImage(null)}
      />
    </div>
  );
};

// Helper Component for Displaying Labels and Values
const DetailItem = ({ label, value }: { label: string; value?: string }) => (
  <div className="flex flex-col">
    <p className="font-semibold capitalize">{label}</p>
    <p className="text-gray-700 text-sm">{value || 'N/A'}</p>
  </div>
);

export default CompanyDetails;
