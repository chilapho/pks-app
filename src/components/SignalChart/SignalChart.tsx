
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
    <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', fontSize: '11px', marginBottom: '8px', flexWrap: 'wrap' }}>
      {payload.map((entry: any, index: number) => {
        const isDashed = entry.isDashed;
        const isBar = entry.type === 'square' || entry.type === 'rect';

        return (
          <div key={`legend-item-${index}`} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <svg width="20" height="12" style={{ display: 'inline-block', verticalAlign: 'middle' }}>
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
            <span style={{ color: '#4A4643', fontWeight: 500 }}>{entry.value}</span>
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
    <div
      style={{
        backgroundColor: '#FFFFFF',
        border: '1px solid #EBE3C4',
        borderRadius: '8px',
        padding: '8px 12px',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
        fontSize: '12px',
        color: '#4A4643',
        minWidth: '130px',
      }}
    >
      <div style={{ fontWeight: 600, marginBottom: '6px', borderBottom: '1px solid #F5EFE6', paddingBottom: '3px', color: '#6B4A22' }}>
        {formattedLabel}
      </div>

      {payload && payload.map((entry: any, index: number) => {
        const val = typeof entry.value === 'number' ? entry.value : entry.value;
        return (
          <div key={`series-${index}`} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: entry.color || entry.fill || entry.stroke, display: 'inline-block', flexShrink: 0 }} />
            <span style={{ fontWeight: 500, color: '#4A4643' }}>{entry.name || entry.dataKey}:</span>
            <span style={{ fontWeight: 700, marginLeft: 'auto', color: '#2B2826' }}>
              {val}{formattedUnit}
            </span>
          </div>
        );
      })}

      {refLines && refLines.map((ref: RefLineConfig, index: number) => {
        const val = typeof ref.y === 'number' ? ref.y : ref.y;
        return (
          <div key={`ref-${index}`} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
            <span style={{ width: 8, height: 2, backgroundColor: ref.stroke, display: 'inline-block', flexShrink: 0 }} />
            <span style={{ fontWeight: 500, color: '#6B6560' }}>{ref.label}:</span>
            <span style={{ fontWeight: 600, marginLeft: 'auto', color: '#6B6560' }}>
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
