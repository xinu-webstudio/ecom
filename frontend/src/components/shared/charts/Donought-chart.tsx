import React from 'react';
import ReactApexChart from 'react-apexcharts';
import { ApexOptions } from 'apexcharts';

interface DonutChartProps {
  data: {
    labelData: string;
    value: number;
  }[];
  height?: number;
  width?: number;
}

export const DonutChart: React.FC<DonutChartProps> = ({
  data,
  height = 350,
  width = 500,
}) => {
  // Colors matching the image design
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
          size: '60%',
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
      show: false,
    },
    tooltip: {
      enabled: false,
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

  // Calculate positions for labels based on actual chart segment positions
  const calculateLabelPositions = (data: any[]) => {
    const total = data.reduce((sum, item) => sum + item.value, 0);
    const positions: Array<{
      x: number;
      y: number;
      angle: number;
      originalAngle: number;
      isLeft: boolean;
    }> = [];

    // First pass: calculate ideal positions
    let cumulativeValue = 0;
    for (let i = 0; i < data.length; i++) {
      // Find the middle point of the current segment
      const segmentMiddle = cumulativeValue + data[i].value / 2;

      // Convert to angle (ApexCharts starts from top and goes clockwise)
      const angle = (segmentMiddle / total) * 2 * Math.PI - Math.PI / 2;
      const radius = 140; // Distance from center
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;

      positions.push({
        x,
        y,
        angle,
        originalAngle: angle,
        isLeft: x < 0,
      });

      cumulativeValue += data[i].value;
    }

    // Second pass: resolve collisions using a more sophisticated algorithm
    const minDistance = 25; // Minimum distance between labels (increased)
    const adjustedPositions = [...positions];
    const radius = 140;

    // Multiple passes to resolve all collisions
    for (let pass = 0; pass < 3; pass++) {
      let hasCollisions = false;

      for (let i = 0; i < adjustedPositions.length; i++) {
        for (let j = i + 1; j < adjustedPositions.length; j++) {
          const pos1 = adjustedPositions[i];
          const pos2 = adjustedPositions[j];

          const distance = Math.sqrt(
            Math.pow(pos1.x - pos2.x, 2) + Math.pow(pos1.y - pos2.y, 2)
          );

          if (distance < minDistance) {
            hasCollisions = true;

            // Calculate the angle between the two positions
            const midAngle = (pos1.angle + pos2.angle) / 2;
            const angleSpread = Math.max(
              0.3,
              (minDistance - distance) / radius
            );

            // Move positions apart
            pos1.angle = midAngle - angleSpread / 2;
            pos2.angle = midAngle + angleSpread / 2;

            // Update coordinates
            pos1.x = Math.cos(pos1.angle) * radius;
            pos1.y = Math.sin(pos1.angle) * radius;
            pos1.isLeft = pos1.x < 0;

            pos2.x = Math.cos(pos2.angle) * radius;
            pos2.y = Math.sin(pos2.angle) * radius;
            pos2.isLeft = pos2.x < 0;
          }
        }
      }

      // If no collisions found, we're done
      if (!hasCollisions) break;
    }

    return adjustedPositions;
  };

  const labelPositions = calculateLabelPositions(data);

  return (
    <div
      className="flex items-center justify-center"
      style={{ width: width, height: height }}
    >
      <div className="relative">
        {/* Chart Container */}
        <div className="relative" style={{ width: 280, height: 280 }}>
          <ReactApexChart
            options={options}
            series={series}
            type="donut"
            height={280}
            width={280}
          />
        </div>

        {/* External Labels */}
        <div className="absolute inset-0 pointer-events-none">
          {data.map((item, index) => {
            const position = labelPositions[index];
            const isLeft = position.isLeft;

            return (
              <div
                key={item.labelData}
                className="absolute flex items-center"
                style={{
                  left: `calc(50% + ${position.x}px)`,
                  top: `calc(50% + ${position.y}px)`,
                  transform: 'translate(-50%, -50%)',
                }}
              >
                {/* Connecting Line */}
                <div
                  className="absolute"
                  style={{
                    width: '40px',
                    height: '1px',
                    left: isLeft ? '50px' : '-90px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background:
                      'repeating-linear-gradient(to right, #d1d5db 0, #d1d5db 2px, transparent 2px, transparent 4px)',
                  }}
                />

                {/* Label Container */}
                <div
                  className={`flex ${isLeft ? 'flex-row-reverse' : 'flex-row'} items-center gap-2 min-w-[100px]`}
                  style={{
                    marginLeft: isLeft ? '-110px' : '90px',
                  }}
                >
                  {/* Percentage */}
                  <div
                    className="text-lg font-bold"
                    style={{ color: colors[index] }}
                  >
                    {Math.round(item.value)}%
                  </div>

                  {/* Category Name */}
                  <div className="text-sm text-gray-600 whitespace-nowrap">
                    {item.labelData}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
