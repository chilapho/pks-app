
import {
  ComposedChart,
  Line,
  Bar,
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
import './SignalChart.css';

const CHART_MARGIN = { top: 10, right: 15, left: 20, bottom: 0 };

interface LineConfig {
  dataKey: string;
  stroke: string;
  fill?: string;
  name: string;
  strokeDasharray?: string;
  strokeWidth?: number;
}

interface RefLineConfig {
  y: number;
  stroke: string;
  label: string;
  position?: 'insideTopLeft' | 'insideBottomLeft' | 'insideTopRight' | 'insideBottomRight';
  strokeDasharray?: string;
}

interface SignalChartProps {
  title: string;
  syncId?: string;
  data: any[];
  lines: LineConfig[];
  chartType?: 'line' | 'bar';
  yUnit?: string;
  refLines?: RefLineConfig[];
  height?: number;
  showLegend?: boolean;
  className?: string;
  useCard?: boolean;
  xAxisKey?: string;
  xAxisFormatter?: (val: any) => string;
}

const renderCustomLegend = (props: any) => {
  const { payload } = props;
  if (!payload || !payload.length) return null;

  return (
    <div className="chart-legend-wrapper">
      {payload.map((entry: any, index: number) => {
        const isDashed = entry.isDashed;
        const isBar = entry.type === 'square' || entry.type === 'rect';

        return (
          <div key={`legend-item-${index}`} className="chart-legend-item">
            <svg width="20" height="12" className="chart-legend-icon">
              {isBar ? (
                <rect x="2" y="1" width="16" height="10" fill={entry.color} rx="2" ry="2" />
              ) : (
                <line
                  x1="0"
                  y1="6"
                  x2="20"
                  y2="6"
                  stroke={entry.color}
                  strokeWidth="2"
                  strokeDasharray={entry.strokeDasharray || (isDashed ? '4 3' : undefined)}
                />
              )}
            </svg>
            <span className="chart-legend-text">{entry.value}</span>
          </div>
        );
      })}
    </div>
  );
};

interface CustomTooltipProps {
  active?: boolean;
  payload?: any[];
  label?: any;
  refLines?: RefLineConfig[];
  yUnit?: string;
  formatTick?: (val: any) => string;
}

function CustomTooltip({
  active,
  payload,
  label,
  refLines = [],
  yUnit = '',
  formatTick,
}: CustomTooltipProps) {
  if (!active || (!payload?.length && !refLines?.length)) return null;

  const formattedUnit = yUnit ? (yUnit.startsWith(' ') ? yUnit : ` ${yUnit}`) : '';
  const formattedLabel = formatTick ? formatTick(label) : label;

  return (
    <div className="chart-tooltip-container">
      <div className="chart-tooltip-title">
        {formattedLabel}
      </div>

      {payload && payload.map((entry: any, index: number) => {
        const val = entry.value;
        return (
          <div key={`series-${index}`} className="chart-tooltip-row">
            <span className="chart-tooltip-dot" style={{ backgroundColor: entry.color || entry.fill || entry.stroke }} />
            <span className="chart-tooltip-label">{entry.name || entry.dataKey}:</span>
            <span className="chart-tooltip-value">
              {val}{formattedUnit}
            </span>
          </div>
        );
      })}

      {refLines && refLines.map((ref: RefLineConfig, index: number) => {
        const val = ref.y;
        return (
          <div key={`ref-${index}`} className="chart-tooltip-row">
            <span className="chart-tooltip-ref-line" style={{ backgroundColor: ref.stroke }} />
            <span className="chart-tooltip-label">{ref.label}:</span>
            <span className="chart-tooltip-value">
              {val}{formattedUnit}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export function SignalChart({
  title,
  syncId,
  data,
  lines,
  chartType = 'line',
  yUnit,
  refLines = [],
  height = 200,
  showLegend = false,
  className = '',
  useCard = true,
  xAxisKey = 'time',
  xAxisFormatter,
}: SignalChartProps) {
  const formatTick = xAxisFormatter || (xAxisKey === 'time' ? (val: any) => (typeof val === 'number' ? `${val}s` : `${val}`) : (val: any) => `${val}`);

  const shouldShowLegend = showLegend || refLines.length > 0;

  const legendPayload = [
    ...lines.map((line) => ({
      id: line.dataKey,
      type: (chartType === 'bar' ? 'square' : 'line') as 'square' | 'line',
      value: line.name,
      color: line.fill || line.stroke,
      isDashed: !!line.strokeDasharray,
    })),
    ...refLines.map((ref) => ({
      id: ref.label,
      type: 'line' as const,
      value: ref.label,
      color: ref.stroke,
      isDashed: true,
      strokeDasharray: ref.strokeDasharray || '4 3',
    })),
  ];

  const inner = (
    <>
      <h3 className="chart-title">{title}</h3>
      <div className="chart-container">
        <ResponsiveContainer width="100%" height={height}>
          <ComposedChart syncId={syncId} data={data} margin={CHART_MARGIN}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F5EFE6" />
            <XAxis
              dataKey={xAxisKey}
              stroke="#9B9590"
              fontSize={11}
              tickLine={false}
              tickFormatter={formatTick}
            />
            <YAxis width={66} stroke="#9B9590" fontSize={11} tickLine={false} unit={yUnit} />
            <Tooltip
              content={<CustomTooltip refLines={refLines} yUnit={yUnit} formatTick={formatTick} />}
            />
            {shouldShowLegend && <Legend verticalAlign="top" content={renderCustomLegend} payload={legendPayload} />}
            {chartType === 'bar'
              ? lines.map((line, idx) => (
                  <Bar
                    key={idx}
                    dataKey={line.dataKey}
                    fill={line.fill || line.stroke}
                    stroke={line.stroke}
                    name={line.name}
                    radius={[4, 4, 0, 0]}
                    maxBarSize={40}
                  />
                ))
              : lines.map((line, idx) => (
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
                strokeDasharray={ref.strokeDasharray || '4 3'}
              />
            ))}
            <Brush
              dataKey={xAxisKey}
              height={20}
              stroke="#8fa482"
              fill="#F5EFE6"
              startIndex={0}
              endIndex={Math.min(data.length - 1, 20)}
              tickFormatter={formatTick}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </>
  );

  if (useCard) {
    return (
      <SurfaceCard className={`chart-wrapper-card ${className}`}>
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
