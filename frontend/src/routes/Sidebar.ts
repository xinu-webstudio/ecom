import { FrontendRoutes } from '../constants';

export const SidebarMainRoutes = {
  title: 'main',
  routes: [
    {
      id: 1,
      path: FrontendRoutes.HOME,
      title: 'Dashboard',
      icon: 'proicons:home',
    },

    {
      id: 2,
      path: '#',
      title: 'Order Management',
      icon: 'mdi:cart',
      children: [
        { path: FrontendRoutes.NEWORDERS, title: 'New Orders', id: 22 },
        { path: FrontendRoutes.ORDERLIST, title: 'Order List', id: 23 },
        {
          path: FrontendRoutes.ASSIGNEDORDERS,
          title: 'Assigned Orders',
          id: 24,
        },
        {
          path: FrontendRoutes.COMPLETEDORDERS,
          title: 'Completed Orders',
          id: 25,
        },
        {
          path: FrontendRoutes.CANCELLEDORDERS,
          title: 'Cancelled Orders',
          id: 26,
        },
      ],
    },

    {
      id: 3,
      path: '#',
      title: 'Product Management',
      icon: 'fluent-mdl2:product-variant',
      children: [
        { path: FrontendRoutes.PRODUCTLIST, title: 'Product List', id: 32 },
        { path: FrontendRoutes.CATEGORYLIST, title: 'Category List', id: 33 },
      ],
    },
    {
      id: 6,
      path: '#',
      title: 'Inventory Management',
      icon: 'carbon:inventory-management',
      children: [
        {
          path: FrontendRoutes.STOCK_OVERVIEW,
          title: 'Stock Overview',
          id: 62,
        },
        {
          path: FrontendRoutes.SUPPLIER,
          title: 'Supplier Management',
          id: 63,
        },
        {
          path: FrontendRoutes.PURCHASE,
          title: 'Purchase Management',
          id: 64,
        },
      ],
    },

    {
      id: 4,
      path: '#',
      title: 'Transaction Management',
      icon: 'clarity:dollar-solid',
      children: [
        {
          path: FrontendRoutes.ALLTRANSACTION,
          title: 'All Transactions',
          id: 42,
        },
        {
          path: FrontendRoutes.VERIFY_TRANSACTION,
          title: 'Verify Transactions',
          id: 43,
        },
      ],
    },
    {
      id: 5,
      path: '#',
      title: 'Delivery Management',
      icon: 'mage:delivery-truck',
      children: [
        {
          path: FrontendRoutes.ASSIGN_DELIVERY_PERSON,
          title: 'Assign Delivery Person',
          id: 52,
        },
        {
          path: FrontendRoutes.DELIVERY_PERSON_LIST,
          title: 'Delivery Person list',
          id: 53,
        },
        {
          path: FrontendRoutes.DELIVERYSETTLEMENT,
          title: 'Delivery Settlement',
          id: 54,
        },
        {
          path: FrontendRoutes.DELIVERYCONFIGURATION,
          title: 'Delivery Configuration',
          id: 55,
        },
        {
          path: FrontendRoutes.DELIVERY_PERSON_REQUEST,
          title: 'Delivery Person Requests',
          id: 56,
        },
      ],
    },

    {
      id: 7,
      path: FrontendRoutes.ATTRIBUTE,
      title: 'Attribute',
      icon: 'flowbite:cell-attributes-outline',
    },
    {
      id: 8,
      path: FrontendRoutes.CUSTOMER,
      title: 'Customer',
      icon: 'prime:user',
    },
    {
      id: 9,
      path: '#',
      title: 'Finance & Expense',
      icon: 'fluent:arrow-trending-lines-20-filled',
      children: [
        {
          id: 91,
          path: FrontendRoutes.EXPENSES,
          title: 'Expense',
        },
        {
          id: 91,
          path: FrontendRoutes.CASHFLOW,
          title: 'Cashflow',
        },
        {
          id: 91,
          path: FrontendRoutes.PROFITLOSS,
          title: 'Profit and Loss',
        },
      ],
    },
    {
      id: 10,
      path: '#',
      title: 'Referral & Rewards',
      icon: 'tabler:gift',
      children: [
        {
          path: FrontendRoutes.REFERALMANAGEMENT,
          title: 'Referral Management',
          id: 22,
        },
        { path: FrontendRoutes.LOYALTYPOINTS, title: 'Loyalty Points', id: 23 },
        {
          path: FrontendRoutes.POINTSCONFIGURATION,
          title: 'Point Configuration',
          id: 24,
        },
      ],
    },
    {
      id: 11,
      path: '#reports',
      title: 'Reports',
      icon: 'iconoir:reports',
      children: [
        {
          path: FrontendRoutes.SALESREPORT,
          title: 'Sales Report',
          id: 22,
        },
        {
          path: FrontendRoutes.DELIVERYREPORT,
          title: 'Delivery Report',
          id: 23,
        },
        { path: FrontendRoutes.ORDERREPORT, title: 'Order Report', id: 24 },
        { path: FrontendRoutes.STOCKREPORT, title: 'Stock Report', id: 25 },
      ],
    },
    {
      id: 12,
      path: FrontendRoutes.BANNER,
      title: 'Banner',
      icon: 'material-symbols-light:planner-banner-ad-pt-outline-rounded',
    },
  ],
};

export const SidebarVoiceRoutes = {
  title: 'Voice & AI',
  routes: [
    {
      id: 301,
      path: '#',
      title: 'Voice Control',
      icon: 'material-symbols:mic',
      children: [
        { path: FrontendRoutes.VOICE_DEMO, title: 'Voice Demo', id: 3011 },
        {
          path: FrontendRoutes.VOICE_DASHBOARD,
          title: 'Voice Dashboard',
          id: 3012,
        },
        { path: FrontendRoutes.VOICE_ADMIN, title: 'Voice Admin', id: 3013 },
        { path: FrontendRoutes.VOICE_TEST, title: 'Voice Test', id: 3014 },
      ],
    },
    {
      id: 302,
      path: '#',
      title: 'Facial Recognition',
      icon: 'material-symbols:face-retouching-natural',
      children: [
        { path: FrontendRoutes.FACIAL_SETUP, title: 'Facial Setup', id: 3021 },
        {
          path: FrontendRoutes.FACIAL_LOGIN_DEMO,
          title: 'Login Demo',
          id: 3022,
        },
        { path: FrontendRoutes.FACIAL_SECURITY, title: 'Security', id: 3023 },
        {
          path: FrontendRoutes.FACIAL_DATA_MANAGEMENT,
          title: 'Data Management',
          id: 3024,
        },
      ],
    },
  ],
};

export const SidebarSettingsRoutes = {
  title: 'Settings',
  routes: [
    {
      id: 111,
      path: FrontendRoutes.NOTIFICATION,
      title: 'Notification',
      icon: 'tdesign:notification',
      children: [],
    },
    {
      id: 222,
      path: FrontendRoutes.PROFILE,
      title: 'Profile',
      icon: 'ic:outline-settings',
      children: [],
    },
  ],
};
