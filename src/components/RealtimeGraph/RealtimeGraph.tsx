import { useEffect, useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer
} from
  'recharts';
import './RealtimeGraph.css';
interface RealtimeGraphProps {
  isRecording: boolean
  resetSignal?: number
}
interface DataPoint {
  time: string
  value: number
}
export function RealtimeGraph({
  isRecording,
  resetSignal = 0,
}: RealtimeGraphProps) {
  const [data, setData] = useState<DataPoint[]>([])
  useEffect(() => {
    // Initialize (and reset) with flat baseline data
    const initialData = Array.from({
      length: 20,
    }).map((_, i) => ({
      time: i.toString(),
      value: 0,
    }))
    setData(initialData)
  }, [resetSignal])
  useEffect(() => {
    // Initialize with some empty/flat data
    const initialData = Array.from({
      length: 20
    }).map((_, i) => ({
      time: i.toString(),
      value: 0
    }));
    setData(initialData);
  }, []);
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRecording) {
      interval = setInterval(() => {
        setData((currentData) => {
          const newData = [...currentData];
          if (newData.length > 50) newData.shift(); // Keep last 50 points
          // Generate a somewhat realistic looking wave
          const time = new Date().toLocaleTimeString('en-US', {
            hour12: false,
            second: '2-digit',
            minute: '2-digit'
          });
          const lastValue = newData[newData.length - 1]?.value || 50;
          const randomDelta = (Math.random() - 0.5) * 15;
          let nextValue = lastValue + randomDelta;
          // Keep within bounds
          if (nextValue > 95) nextValue = 95;
          if (nextValue < 5) nextValue = 5;
          newData.push({
            time,
            value: nextValue
          });
          return newData;
        });
      }, 500);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRecording]);
  return (
    <div className="realtime-graph-wrapper">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={data}
          margin={{
            top: 20,
            right: 20,
            bottom: 20,
            left: 0
          }}>

          <CartesianGrid
            strokeDasharray="3 3"
            stroke="#EBE3C4"
            vertical={false} />

          <XAxis
            dataKey="time"
            stroke="#9B9590"
            fontSize={12}
            tickLine={false}
            axisLine={false}

            minTickGap={30} />

          <YAxis
            stroke="#9B9590"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            domain={[0, 100]} />

          <Line
            type="monotone"
            dataKey="value"
            stroke="#6B4A22"
            strokeWidth={3}
            dot={false}
            isAnimationActive={false} // Disable animation for smoother realtime feel
          />
        </LineChart>
      </ResponsiveContainer>
    </div>);

}