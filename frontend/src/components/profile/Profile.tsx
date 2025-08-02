import { ICompany } from '@/(___types)/_type-company';
import type React from 'react';
import { useState } from 'react';
import EditProfile from './EditProfile';
import EditCompany from './EditCompany';
import CompanyDetails from './CompanyDetails';
import { createCookieSessionStorage } from 'react-router-dom';
import { FacialDataManagement } from '@/pages/FacialDataManagement';

export default function ProfilePage({
  userProfile,
  companyProfile,
}: {
  userProfile: any;
  companyProfile: ICompany;
}) {
  const [activeTab, setActiveTab] = useState('profile');

  return (
    <div className="min-h-screen  p-4 md:p-6">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-2xl font-bold text-black mb-6">Profile</h1>

        <div className="rounded-xl flex flex-col gap-5  overflow-hidden">
          <div className="bg-white rounded-md">
            <div className="relative">
              <div className="h-32 bg-blue-400 flex items-center justify-end">
                <div className="h-full w-full flex flex-row-reverse">
                  <div className="h-full w-full">
                    <img
                      src="/companylogo.png"
                      alt="company-logo"
                      className="h-full w-full object-contain"
                      id="logo"
                    />
                  </div>
                </div>
              </div>

              <div className="absolute -bottom-12 left-4 md:left-8">
                <div className="relative">
                  <img
                    src="/public/avatar.png"
                    alt="profile"
                    className="w-24 h-24 rounded-full "
                  />

                  <button className="absolute -bottom-2 -right-2 bg-white rounded-full p-1 shadow-md hover:bg-gray-100 transition-colors">
                    {/* <Pencil className="h-4 w-4 text-gray-600" /> */}
                  </button>
                </div>
              </div>
            </div>

            <div className=" pt-12  px-4 md:px-8">
              <h2 className="text-2xl font-semibold">{userProfile.name}</h2>
              <p className="text-gray-600">{userProfile.role}</p>
            </div>
            <div className="flex gap-2 md:pt-4  px-4">
              {[
                'profile',
                'Edit Profile',
                'company',
                'Edit Company',
                'Facial Recognition',
              ].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-1 pt-2 pb-1 rounded-sm   transition-colors ${
                    activeTab === tab
                      ? 'border-b-2  border-blue-500'
                      : 'text-black rounded-md hover:bg-gray-100 '
                  }`}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>
          </div>
          <div className="bg-white rounded-md p-4 ">
            {activeTab === 'profile' && (
              <div className="space-y-6 border shadow-sm rounded-md px-3 border-gray-400">
                <div className="grid grid-cols-4 gap-3 py-4">
                  {Object.entries(userProfile).map(
                    (value: [string, unknown], index: number) => (
                      <div className="flex flex-col leading-5">
                        <p className="font-semibold  capitalize">{value[0]}</p>
                        <p className="text-gray-700 text-sm whitespace-nowrap">
                          {value[1] as React.ReactNode}
                        </p>
                      </div>
                    )
                  )}
                </div>
              </div>
            )}

            {activeTab === 'company' && (
              <CompanyDetails companyProfile={companyProfile} />
            )}
            {activeTab === 'Edit Profile' && (
              <EditProfile editData={userProfile} />
            )}
            {activeTab === 'Edit Company' && (
              <EditCompany editData={companyProfile} />
            )}

            {activeTab === 'Facial Recognition' && <FacialDataManagement />}
          </div>
        </div>
      </div>
    </div>
  );
}
