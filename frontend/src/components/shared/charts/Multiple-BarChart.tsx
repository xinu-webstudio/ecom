import ReactApexChart from 'react-apexcharts';

interface BarChartProps {
  data1?: { labelData: string; value: number }[];
  data2?: { labelData: string; value: number }[];
  data3?: { labelData: string; value: number }[];
  height?: number;
  colors?: string[];
}

const MultipleBarChart = ({
  data1 = [],
  data2 = [],
  data3 = [],
  height = 300,
  colors = ['#4A90E2', '#50C878', '#FF5733'],
}: BarChartProps) => {
  const categories = data1.map((item) => item.labelData);

  const options = {
    chart: {
      id: 'multiple-bar-chart',
      type: 'bar' as const,
      toolbar: { show: false },
    },
    xaxis: {
      categories: categories,
      axisBorder: { show: false },
      axisTicks: { show: false },
    },
    grid: { show: false },
    dataLabels: { enabled: false },
    plotOptions: {
      bar: {
        columnWidth: '15%',
        borderRadius: 1,
      },
    },
    colors: colors,
  };

  const series = [
    {
      name: 'Total Stock',
      data: data1.map((item) => item.value),
    },
    {
      name: 'Low Stock Items',
      data: data2.map((item) => item.value),
    },
    {
      name: 'Out of Stock Items',
      data: data3.map((item) => item.value),
    },
  ];

  return (
    <div className="w-full">
      {series.some((s) => s.data.length > 0) ? (
        <ReactApexChart
          options={options}
          series={series}
          type="bar"
          height={height}
        />
      ) : (
        <p className="text-center text-gray-500">No chart data available</p>
      )}
    </div>
  );
};

export default MultipleBarChart;
