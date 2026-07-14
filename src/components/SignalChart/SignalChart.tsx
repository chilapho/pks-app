
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
  Brush
} from 'recharts';
import { SurfaceCard } from '../SurfaceCard/SurfaceCard.tsx';

const CHART_MARGIN = { top: 10, right: 15, left: 20, bottom: 0 };

interface LineConfig {
  dataKey: string;
  stroke: string;
  name: string;
  strokeDasharray?: string;
  strokeWidth?: number;
}

interface RefLineConfig {
  y: number;
  stroke: string;
  label: string;
  position?: 'insideTopLeft' | 'insideBottomLeft';
}

interface SignalChartProps {
  title: string;
  syncId: string;
  data: any[];
  lines: LineConfig[];
  yUnit?: string;
  refLines?: RefLineConfig[];
  height?: number;
  showLegend?: boolean;
  className?: string;
  useCard?: boolean;
}

export function SignalChart({
  title,
  syncId,
  data,
  lines,
  yUnit,
  refLines = [],
  height = 200,
  showLegend = false,
  className = '',
  useCard = true
}: SignalChartProps) {
  const inner = (
    <>
      <h3 className="chart-title">{title}</h3>
      <div className="chart-container">
        <ResponsiveContainer width="100%" height={height}>
          <LineChart syncId={syncId} data={data} margin={CHART_MARGIN}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F5EFE6" />
            <XAxis dataKey="index" stroke="#9B9590" fontSize={11} tickLine={false} />
            <YAxis stroke="#9B9590" fontSize={11} tickLine={false} unit={yUnit} />
            <Tooltip />
            {showLegend && <Legend verticalAlign="top" height={36} />}
            {lines.map((line, idx) => (
              <Line
                key={idx}
                type="monotone"
                dataKey={line.dataKey}
                stroke={line.stroke}
                strokeWidth={line.strokeWidth ?? 2}
                dot={false}
                name={line.name}
                strokeDasharray={line.strokeDasharray}
              />
            ))}
            {refLines.map((ref, idx) => (
              <ReferenceLine
                key={idx}
                y={ref.y}
                stroke={ref.stroke}
                strokeDasharray="3 3"
                label={{ value: ref.label, position: ref.position ?? 'insideTopLeft', fill: ref.stroke }}
              />
            ))}
            <Brush dataKey="index" height={20} stroke="#8fa482" fill="#F5EFE6" startIndex={0} endIndex={Math.min(data.length - 1, 20)} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </>
  );

  if (useCard) {
    return (
      <SurfaceCard className={`chart-wrapper-card ${className}`} padding="p-6">
        {inner}
      </SurfaceCard>
    );
  }

  return (
    <div className={`session-chart-item ${className}`}>
      {inner}
    </div>
  );
}
