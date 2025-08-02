import { FrontendRoutes, OrderManagementBasicSetup } from '@/constants';
import { CancelledOrderpage } from './CancelledOrders';
import { Text, TitleBreadCrumb } from '@/components';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Icon } from '@iconify/react/dist/iconify.js';

const navigate = [
  {
    id: 'add-attribute',
    title: 'Driver',
    icon: 'healthicons:truck-driver-outline',
    path: FrontendRoutes.CANCELLEDORDERS,
  },
  {
    id: 'add-attributes',
    title: 'Admin',
    icon: 'wpf:administrator',
    path: FrontendRoutes.CANCELLEDORDERBYADMIN,
  },
];

const CancelOrderMasterPage = () => {
  const url = useLocation();
  return (
    <div className="flex flex-col pl-7 pr-8 gap-6" id="parent">
      <TitleBreadCrumb
        breadcrumbData={
          OrderManagementBasicSetup().cancelledOrderBreadcrumbData
        }
        title="Cancelled Orders"
      />

      <section>
        <div className="flex place-items-center gap-6 border border-grey-cadet-blue bg-white  ">
          {navigate.map((nav) => (
            <Link
              key={nav.id}
              className={`flex place-items-center gap-1 cursor-pointer py-5 px-3  ${
                nav.path === url.pathname && 'border-b border-primary-blue'
              }`}
              to={nav.path}
            >
              <Icon
                icon={nav.icon}
                color={`${nav.path === url.pathname ? '#2275FC' : '#454545'}`}
              />
              <Text
                size="body-sm-lg"
                variant={`${
                  nav.path === url.pathname ? 'primary-blue' : 'grey-600'
                }`}
              >
                {nav.title}
              </Text>
            </Link>
          ))}
        </div>
        <Outlet />
      </section>
    </div>
  );
};

export default CancelOrderMasterPage;
