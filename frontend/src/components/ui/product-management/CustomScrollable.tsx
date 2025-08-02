import { useEffect } from 'react';

// This component can be used to apply custom scrollbar styles to specific pages
export const CustomScrollbar = () => {
  useEffect(() => {
    // Add custom scrollbar styles to head
    const styleElement = document.createElement('style');
    styleElement.textContent = `
      .product-list-container::-webkit-scrollbar {
        display: block !important;
        width: 8px;
      }
      .product-list-container::-webkit-scrollbar-track {
        background: #f1f1f1;
        border-radius: 10px;
      }
      .product-list-container::-webkit-scrollbar-thumb {
        background: #888;
        border-radius: 10px;
      }
      .product-list-container::-webkit-scrollbar-thumb:hover {
        background: #555;
      }
      /* For Firefox */
      .product-list-container {
        scrollbar-width: thin;
        scrollbar-color: #888 #f1f1f1;
      }
      
      html.product-list-page {
        scrollbar-width: thin;
        scrollbar-color: #888 #f1f1f1;
      }
      
      html.product-list-page::-webkit-scrollbar {
        display: block !important;
        width: 8px;
      }
      
      html.product-list-page::-webkit-scrollbar-track {
        background: #f1f1f1;
        border-radius: 10px;
      }
      
      html.product-list-page::-webkit-scrollbar-thumb {
        background: #888;
        border-radius: 10px;
      }
      
      html.product-list-page::-webkit-scrollbar-thumb:hover {
        background: #555;
      }
    `;
    document.head.appendChild(styleElement);

    // Add class to html element to enable scrollbar for this page
    document.documentElement.classList.add('product-list-page');

    return () => {
      // Clean up when component unmounts
      document.head.removeChild(styleElement);
      document.documentElement.classList.remove('product-list-page');
    };
  }, []);

  return null;
};
