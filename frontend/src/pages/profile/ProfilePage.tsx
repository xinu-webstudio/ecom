import Profile from '@/components/profile/Profile';
import { useAuth } from '@/hooks/useAuth';
import { useGetComapanyData } from '@/server-action/api/company';

const ProfilePage = () => {
  const userInfo = useAuth();

  const { data: companyData } = useGetComapanyData();

  console.log(userInfo?.data, 'userinfo');

  const companyDetails = {
    _id: companyData?.getCompany?._id,
    bankQr: companyData?.getCompany?.bankQr ?? [],
    email: companyData?.getCompany?.email,
    logo: companyData?.getCompany?.logo,
    name: companyData?.getCompany?.name,
    phone: companyData?.getCompany?.phone,
    address: companyData?.getCompany?.address,
  };

  const userDetails = {
    // _id: userInfo?.data?.user?._id ?? 'N/A',
    name: userInfo?.data?.user?.name ?? 'N/A',
    // role: userInfo?.data?.user?.role ?? 'N/A',
    email: userInfo?.data?.user?.email ?? 'N/A',
    address: userInfo?.data?.user?.address ?? 'N/A',
    gender: userInfo?.data?.user?.gender ?? 'N/A',
    dob: userInfo?.data?.user?.dob ?? 'N/A',
    // joinDate: new Date(userInfo?.data?.user?.joinDate)?.toDateString() ?? 'N/A',
    phone: userInfo?.data?.user?.phone ?? 'N/A',
    // loyaltyPoints: userInfo?.data?.user?.loyaltyPoints ?? 'N/A',
    // status: userInfo?.data?.user?.status ?? 'N/A',
  };
  return (
    <div>
      <Profile userProfile={userDetails} companyProfile={companyDetails} />
    </div>
  );
};

export default ProfilePage;
