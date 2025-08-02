import React, { useState, useEffect } from 'react';
import { Icon } from '@iconify/react';

export const TokenDebugger: React.FC = () => {
  const [tokenInfo, setTokenInfo] = useState<any>({});

  useEffect(() => {
    const checkTokens = () => {
      const tokens = {
        token: localStorage.getItem('token'),
        _UPLFMMATRIX: localStorage.getItem('_UPLFMMATRIX'),
        _TFDSFUMATRIX: localStorage.getItem('_TFDSFUMATRIX'),
        _GBLFMATRIX: localStorage.getItem('_GBLFMATRIX'),
        _WBMJEBUJPMMATRIX: localStorage.getItem('_WBMJEBUJPMMATRIX'),
        user: localStorage.getItem('user'),
      };

      setTokenInfo(tokens);
    };

    checkTokens();
    
    // Check every 2 seconds for changes
    const interval = setInterval(checkTokens, 2000);
    
    return () => clearInterval(interval);
  }, []);

  const testFacialAPI = async () => {
    const token = localStorage.getItem('_UPLFMMATRIX') || localStorage.getItem('token');
    
    try {
      const response = await fetch('/api/v1/en/facial/profile', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      const result = await response.json();
      console.log('Facial API Test Result:', result);
      
      alert(`API Test Result: ${response.status} - ${JSON.stringify(result, null, 2)}`);
    } catch (error) {
      console.error('API Test Error:', error);
      alert(`API Test Error: ${error}`);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 bg-white border border-gray-300 rounded-lg shadow-lg p-4 max-w-md z-50">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-gray-800 flex items-center">
          <Icon icon="material-symbols:bug-report" className="mr-2 text-orange-600" />
          Token Debugger
        </h3>
      </div>
      
      <div className="space-y-2 text-xs">
        <div>
          <span className="font-medium">Main Token (_UPLFMMATRIX):</span>
          <div className="bg-gray-100 p-1 rounded mt-1 break-all">
            {tokenInfo._UPLFMMATRIX ? 
              `${tokenInfo._UPLFMMATRIX.substring(0, 20)}...` : 
              'Not found'
            }
          </div>
        </div>
        
        <div>
          <span className="font-medium">Fallback Token (token):</span>
          <div className="bg-gray-100 p-1 rounded mt-1 break-all">
            {tokenInfo.token ? 
              `${tokenInfo.token.substring(0, 20)}...` : 
              'Not found'
            }
          </div>
        </div>
        
        <div>
          <span className="font-medium">User Data:</span>
          <div className="bg-gray-100 p-1 rounded mt-1">
            {tokenInfo.user ? 'Present' : 'Not found'}
          </div>
        </div>
        
        <div>
          <span className="font-medium">Other Tokens:</span>
          <div className="bg-gray-100 p-1 rounded mt-1">
            <div>_TFDSFUMATRIX: {tokenInfo._TFDSFUMATRIX ? 'Present' : 'Missing'}</div>
            <div>_GBLFMATRIX: {tokenInfo._GBLFMATRIX ? 'Present' : 'Missing'}</div>
            <div>_WBMJEBUJPMMATRIX: {tokenInfo._WBMJEBUJPMMATRIX ? 'Present' : 'Missing'}</div>
          </div>
        </div>
      </div>
      
      <div className="mt-3 space-y-2">
        <button
          onClick={testFacialAPI}
          className="w-full bg-blue-600 text-white py-1 px-2 rounded text-xs hover:bg-blue-700"
        >
          Test Facial API
        </button>
        
        <div className="text-xs text-gray-600">
          <strong>Status:</strong> {
            tokenInfo._UPLFMMATRIX || tokenInfo.token ? 
              '✅ Token Available' : 
              '❌ No Token Found'
          }
        </div>
      </div>
    </div>
  );
};
