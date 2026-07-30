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
  sampleRate?: number
}

interface DataPoint {
  time: number
  value: number
}

export function RealtimeGraph({
  isRecording,
  resetSignal = 0,
  sampleRate = 2,
}: RealtimeGraphProps) {
  const [data, setData] = useState<DataPoint[]>([])
  const [, setSampleCount] = useState<number>(0)

  useEffect(() => {
    // Initialize (and reset) with flat baseline data in seconds
    const effectiveSampleRate = sampleRate > 0 ? sampleRate : 1
    const initialData = Array.from({
      length: 20,
    }).map((_, i) => ({
      time: parseFloat((i / effectiveSampleRate).toFixed(2)),
      value: 0,
    }))
    setData(initialData)
    setSampleCount(19)
  }, [resetSignal, sampleRate])

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRecording) {
      const intervalMs = Math.max(50, Math.round(1000 / (sampleRate > 0 ? sampleRate : 2)))
      interval = setInterval(() => {
        setSampleCount((prevCount) => {
          const nextCount = prevCount + 1
          const effectiveSampleRate = sampleRate > 0 ? sampleRate : 1
          const timeInSeconds = parseFloat((nextCount / effectiveSampleRate).toFixed(2))

          setData((currentData) => {
            const newData = [...currentData]
            if (newData.length > 50) newData.shift() // Keep last 50 points

            const lastValue = newData[newData.length - 1]?.value || 50
            const randomDelta = (Math.random() - 0.5) * 15
            let nextValue = lastValue + randomDelta
            if (nextValue > 95) nextValue = 95
            if (nextValue < 5) nextValue = 5

            newData.push({
              time: timeInSeconds,
              value: nextValue
            })
            return newData
          })

          return nextCount
        })
      }, intervalMs)
    }
    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isRecording, sampleRate])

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
            minTickGap={30}
            tickFormatter={(val) => typeof val === 'number' ? `${val}s` : `${val}`} />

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