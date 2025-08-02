import { Icon } from '@iconify/react/dist/iconify.js';
import { useState } from 'react';
import { CSVLink } from 'react-csv';
import { Text } from '../Text';
import { useOutsideClick } from '@/hooks/UseOutsideClick';

// Error boundary component remains the same

interface headerOptionPropTypes {
  filterOptions?: string[];
  filterTitle?: string;
  onFilterSelect?: () => {};
  secondButtonIcon?: string;
  secondButtonTitle?: string;
  onSecondButtonOnClick?: () => void;
  secondButtonBGColor?: string;
  canDownload?: boolean;
  canExportCSV?: boolean;
  tableData?: any;
  transactionTableColumn?: any;
  downloadPdfFileName?: string;
  downloadCsvFileName?: string;
  showSecondButton?: boolean;
  pdfDownloader?: any;
}

export const HeaderOptions = ({
  filterTitle,
  filterOptions,
  onFilterSelect,
  secondButtonIcon,
  secondButtonTitle,
  secondButtonBGColor,
  onSecondButtonOnClick,
  canDownload,
  canExportCSV,
  pdfDownloader,
  tableData,
  transactionTableColumn,
  showSecondButton = false,
  downloadCsvFileName = 'download.csv',
}: headerOptionPropTypes) => {
  const [isDownloadOpen, setIsDownloadOpen] = useState(false);
  const downloadRef = useOutsideClick(() => setIsDownloadOpen(false));

  const filteredHeaders = transactionTableColumn?.map((h: any) => ({
    label: h.header,
    key: h.key,
  }));

  return (
    <section
      className="flex place-items-center justify-end gap-6"
      id="filter-export"
    >
      <section className="flex relative gap-4 items-center">
        {filterOptions && (
          <div className="flex place-items-center gap-2 border border-grey-200 bg-white py-3 px-2 rounded">
            <Text variant="lynch-400" size="body-base-default">
              {filterTitle}:
            </Text>
            <select className="outline-none text-base text-grey-800 bg-white">
              <option value="">Select</option>
              {filterOptions?.map((filter, index) => (
                <option value={filter} key={index} onSelect={onFilterSelect}>
                  {filter}
                </option>
              ))}
            </select>
          </div>
        )}

        {showSecondButton && (
          <div
            className={`flex place-items-center gap-2 border border-primary-blue cursor-pointer py-3 ${
              secondButtonBGColor === 'primary-blue'
                ? 'bg-primary-blue'
                : 'bg-white'
            } px-2 rounded`}
            onClick={() => {
              setIsDownloadOpen(true);
              onSecondButtonOnClick?.();
            }}
          >
            <Icon
              icon={secondButtonIcon ?? ''}
              color={
                secondButtonBGColor === 'primary-blue' ? 'white' : '#2275FC'
              }
            />
            <Text
              variant={
                secondButtonBGColor === 'primary-blue'
                  ? 'white'
                  : 'primary-blue'
              }
              size="body-base-default"
            >
              {secondButtonTitle}
            </Text>
          </div>
        )}

        {isDownloadOpen && (
          <div
            className="absolute top-full left-0 mt-1 w-auto bg-white border border-grey-200 rounded shadow-lg z-10"
            ref={downloadRef}
          >
            {canDownload && tableData && pdfDownloader}

            {canExportCSV && tableData.length > 0 && (
              <CSVLink
                data={tableData}
                headers={filteredHeaders}
                filename={downloadCsvFileName}
                className="block"
              >
                <div className="px-6 text-nowrap py-2 hover:bg-gray-50 cursor-pointer text-sm">
                  Download CSV
                </div>
              </CSVLink>
            )}
          </div>
        )}
      </section>
    </section>
  );
};
