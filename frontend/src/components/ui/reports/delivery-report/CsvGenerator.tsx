export const generateDeliverySummaryCSV = (data: any[]) => {
  const csvConverter = data?.map((sub: any) => ({
    customer: sub?.customer?.name,
    orderStatus: sub?.orderStatus,
    orderCreated: sub?.orderTimeline?.orderCreated,
    orderDelivered: sub?.orderTimeline?.deliveryCompletion,
    deliveryPerson: sub?.deliveryPerson?.name,
  }));

  return csvConverter ?? [];
};

export const generateDynamicCSV = <T extends Record<string, any>>(
  data: T[],
  keys: (keyof T)[]
): Record<string, any>[] => {
  if (!data || data.length === 0 || keys.length === 0) return [];

  return data.map((row) =>
    keys.reduce(
      (acc, key) => {
        acc[key as string] = row[key] ?? '';
        return acc;
      },
      {} as Record<string, any>
    )
  );
};

export const generateCSVFromColumns = <T extends Record<string, any>>(
  data: T[],
  columns: {
    key: keyof T;
    header: string;
    render: (_: any, row: T) => JSX.Element | string;
  }[]
): string => {
  if (!data || data.length === 0 || columns.length === 0) return '';

  // Generate CSV header row using the provided headers
  const csvHeader = columns.map((col) => col.header).join(',');

  // Generate CSV rows by extracting data via render functions
  const csvRows = data.map((row) =>
    columns
      .map((col) => {
        // Extract text from JSX elements if necessary
        const renderedValue = col.render(null, row);
        return typeof renderedValue === 'string'
          ? renderedValue
          : (renderedValue as any)?.props?.children || 'N/A';
      })
      .map((value) => `"${value}"`) // Quote values to handle commas
      .join(',')
  );

  // Combine the header and rows into a CSV string
  return [csvHeader, ...csvRows].join('\n');
};
