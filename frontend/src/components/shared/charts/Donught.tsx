import React from 'react';
import ReactApexChart from 'react-apexcharts';
import { ApexOptions } from 'apexcharts';

interface DonutProps {
  data: {
    labelData: string;
    value: number;
  }[];
  height?: number;
  width?: number;
}

export const Donought: React.FC<DonutProps> = ({
  data,
  height = 350,
  width = 500,
}) => {
  // Colors matching the design requirements
  const colors = [
    '#FF6B47', // Orange for Groceries
    '#4ECDC4', // Teal for Beauty
    '#45B7D1', // Blue for Kids
    '#96CEB4', // Green for Gifting
    '#FFEAA7', // Yellow for Sports
    '#DDA0DD', // Purple for Stationary
    '#FFB6C1', // Pink
    '#98D8C8', // Mint
    '#F7DC6F', // Light Yellow
    '#BB8FCE', // Light Purple
  ];

  const options: ApexOptions = {
    chart: {
      type: 'donut',
      background: 'transparent',
      fontFamily: 'Inter, sans-serif',
    },
    colors: colors,
    labels: data.map((item) => item.labelData),
    dataLabels: {
      enabled: false,
    },
    plotOptions: {
      pie: {
        donut: {
          size: '65%',
          labels: {
            show: false,
          },
        },
        offsetY: 0,
      },
    },
    stroke: {
      show: false,
    },
    legend: {
      show: false, // We'll create custom legend
    },
    tooltip: {
      enabled: true,
      y: {
        formatter: function (val) {
          return val + '%';
        },
      },
    },
    responsive: [
      {
        breakpoint: 480,
        options: {
          chart: {
            width: 200,
          },
        },
      },
    ],
  };

  const series = data.map((item) => item.value);

  return (
    <div
      className="flex items-center gap-8"
      style={{ width: width, height: height }}
    >
      {/* Chart Container */}
      <div className="flex-shrink-0">
        <ReactApexChart
          options={options}
          series={series}
          type="donut"
          height={280}
          width={280}
        />
      </div>

      {/* Custom Legend */}
      <div className="flex flex-col gap-3">
        {data.map((item, index) => (
          <div key={item.labelData} className="flex items-center gap-3">
            {/* Color Indicator */}
            <div
              className="w-4 h-4 rounded-full flex-shrink-0"
              style={{ backgroundColor: colors[index] }}
            />

            {/* Label and Percentage */}
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-700 font-medium">
                {item.labelData}
              </span>
              <span
                className="text-sm font-bold"
                style={{ color: colors[index] }}
              >
                {Math.round(item.value)}%
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
