// ---------------------------------------------------------------------------
// Generated from http://localhost:8080/openapi.yaml
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// Shared
// ---------------------------------------------------------------------------

/** Custom string key-value pairs provided by the experimenter. */
export type Properties = Record<string, string>;

// ---------------------------------------------------------------------------
// Experiment
// ---------------------------------------------------------------------------

/** Writable fields of an experiment (POST / PATCH body). */
export interface ExperimentInput {
  /** Identifier of the test person / patient. e.g. "P-0042" */
  patientNumber?: string | null;
  /** Body height in centimeters. */
  height?: number | null;
  /** Age in years. */
  age?: number | null;
  /** Body weight in kilograms. */
  weight?: number | null;
  properties?: Properties;
}

/** Full experiment resource returned by the API. */
export interface Experiment extends ExperimentInput {
  /** Server-assigned unique id. */
  id: string;
  /** Creation timestamp (ISO 8601, UTC). */
  createdAt: string;
}

/** Paginated list of experiments returned by GET /experiments. */
export interface ExperimentPage {
  items: Experiment[];
  page: number;
  pageSize: number;
  /** Total number of experiments (across all pages). */
  total: number;
}

// ---------------------------------------------------------------------------
// Exercise
// ---------------------------------------------------------------------------

/** Writable fields of an exercise (POST / PATCH body). */
export interface ExerciseInput {
  properties?: Properties;
}

/** Recording state of an exercise. */
export type RecordingStatus = 'idle' | 'recording' | 'stopped';

/** Full exercise resource returned by the API. */
export interface Exercise {
  /** Server-assigned unique id. */
  id: string;
  /** Id of the owning experiment. */
  experimentId: string;
  /** Creation timestamp (ISO 8601, UTC). */
  createdAt: string;
  /** Current recording state of the exercise. */
  recordingStatus: RecordingStatus;
  /** Whether recorded data is present for this exercise. */
  hasData: boolean;
  /** When the current/last recording started (null if never started). */
  recordingStartedAt: string | null;
  /** When the current/last recording stopped (null if not stopped). */
  recordingEndedAt: string | null;
  properties?: Properties;
}

/** Paginated list of exercises returned by GET /exercises. */
export interface ExercisePage {
  items: Exercise[];
  page: number;
  pageSize: number;
  /** Total number of exercises (across all pages). */
  total: number;
}

// ---------------------------------------------------------------------------
// Exercise data / signals
// ---------------------------------------------------------------------------

/** A one-dimensional signal channel of floating-point samples. */
export interface SignalFloat {
  /** The sample values. */
  values: number[];
  /** Sampling rate in Hz. */
  sampleRate: number;
  /** Physical unit of the samples. */
  unit?: string;
}

/** Vertical/horizontal mouth opening relative to the video frame size. */
export interface MouthOpening {
  /** Tuples of [vertical, horizontal] opening, each relative to frame size. */
  values: [number, number][];
  /** Sampling rate in Hz. */
  sampleRate: number;
}

/** Per-signal scalar statistic (average or median). */
export interface AggregateStats {
  mouthOpeningVertical?: number;
  mouthOpeningHorizontal?: number;
  soundPressure?: number;
  footSpeed?: number;
  stepLength?: number;
}

/** Recorded and processed data for one exercise, grouped by signal type. */
export interface ExerciseData {
  exerciseId: string;
  /** Timestamp when the recording started. */
  startedAt: string | null;
  /** Timestamp when the recording ended. */
  endedAt: string | null;
  mouthOpening: MouthOpening;
  /** Sound pressure — unit is "Pa" or "dB". */
  soundPressure: SignalFloat & { unit: 'Pa' | 'dB' };
  /** Foot speed in centimeters per second. */
  footSpeed: SignalFloat & { unit: 'cm/s' };
  aggregates: {
    stepLengths?: {
      values: number[];
      unit: 'cm';
    };
    averages?: AggregateStats;
    medians?: AggregateStats;
  };
}

// ---------------------------------------------------------------------------
// Error
// ---------------------------------------------------------------------------

/** Standard API error body. */
export interface ApiError {
  error: string;
}
