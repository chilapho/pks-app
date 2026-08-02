import { useState, useEffect } from 'react';
import useSWR from 'swr';
import { useLocation } from 'wouter';
import { X, Search, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { SurfaceCard } from '../../components/SurfaceCard/SurfaceCard.tsx';
import { FormField, TextInput } from '../../components/FormField/FormField.tsx';
import { SearchableSelect } from '../../components/SearchableSelect/SearchableSelect.tsx';
import { Button } from '../../components/Button/Button.tsx';
import { StatusBadge } from '../../components/StatusBadge/StatusBadge.tsx';
import { fetcher, API_BASE } from '../../lib/api.ts';
import './ExperimentList.css';

import type { Experiment, ExperimentPage } from '../../lib/types.ts';

interface ExperimentListProps {
  onNewExperiment?: () => void;
}

export function ExperimentList({ onNewExperiment }: ExperimentListProps = {}) {
  const [, setLocation] = useLocation();

  // SWR: fetch all experiments (large page size for client-side filtering).
  // Polls every 30 s to pick up changes from other experimenters.
  const {
    data,
    error: swrError,
    isLoading,
    mutate,
  } = useSWR<ExperimentPage>(
    `${API_BASE}/experiments?pageSize=1000`,
    fetcher,
    { refreshInterval: 30_000 }
  );

  const experiments: Experiment[] = data?.items ?? [];
  const error = swrError
    ? swrError.message ?? `Could not connect to ${API_BASE}/experiments.`
    : null;

  // Filters State
  const [filterPatientNumber, setFilterPatientNumber] = useState<string>('');
  const [filterAge, setFilterAge] = useState<string>('');
  const [filterGender, setFilterGender] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [filterDate, setFilterDate] = useState<string>('');

  // Pagination State
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(() => {
    const cached = localStorage.getItem('experiments_pageSize');
    return cached ? parseInt(cached, 10) : 10;
  });

  // Reset page and revalidate when filters change
  useEffect(() => {
    setCurrentPage(1);
    mutate();
  }, [filterPatientNumber, filterAge, filterGender, filterStatus, filterDate]);

  // Reset all filters
  const handleResetFilters = () => {
    setFilterPatientNumber('');
    setFilterAge('');
    setFilterGender('');
    setFilterStatus('');
    setFilterDate('');
  };

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    setCurrentPage(1);
    localStorage.setItem('experiments_pageSize', newSize.toString());
    mutate();
  };

  // Helper: Calculate age dynamically from Date of Birth
  const getCalculatedAge = (dobString: string | undefined | null): number | null => {
    if (!dobString) return null;
    const dob = new Date(dobString);
    if (isNaN(dob.getTime())) return null;
    const diff = Date.now() - dob.getTime();
    const ageDate = new Date(diff);
    return Math.abs(ageDate.getUTCFullYear() - 1970);
  };

  // Client-side filtering and default sorting logic (createdDate desc)
  const filteredExperiments = experiments
    .filter((exp) => {
      // 0. Patient Number Filter (case-insensitive partial match)
      if (filterPatientNumber) {
        const pNum = (exp.patientNumber || '').toLowerCase();
        if (!pNum.includes(filterPatientNumber.trim().toLowerCase())) return false;
      }

      // 1. Age Filter (calculated from Date of Birth, with fallback to stored age)
      const calcAge = getCalculatedAge(exp.properties?.dateOfBirth);
      const currentAge = calcAge !== null ? calcAge : exp.age;
      if (filterAge && currentAge !== null && currentAge !== undefined) {
        if (currentAge.toString() !== filterAge) return false;
      } else if (filterAge && (currentAge === null || currentAge === undefined)) {
        return false;
      }

      // 2. Gender Filter
      const expGender = exp.properties?.gender || '';
      if (filterGender && expGender.toLowerCase() !== filterGender.toLowerCase()) {
        return false;
      }

      // 3. Status Filter
      const expStatus = exp.properties?.status || '';
      if (filterStatus && expStatus.toLowerCase() !== filterStatus.toLowerCase()) {
        return false;
      }

      // 4. Date Filter (match YYYY-MM-DD)
      if (filterDate) {
        const createdDateString = new Date(exp.createdAt).toISOString().split('T')[0];
        if (createdDateString !== filterDate) return false;
      }

      return true;
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  // Pagination calculation
  const totalPages = Math.ceil(filteredExperiments.length / pageSize);
  const startItem = filteredExperiments.length > 0 ? (currentPage - 1) * pageSize + 1 : 0;
  const endItem = Math.min(currentPage * pageSize, filteredExperiments.length);
  const paginatedExperiments = filteredExperiments.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const hasActiveFilters = !!(filterPatientNumber || filterAge || filterGender || filterStatus || filterDate);

  return (
    <div className="experiment-list-container">
      {/* Header section with Title and Clear Filters */}
      <div className="list-header-row">
        <h1 className="list-title">List of Experiments</h1>
        <div className="header-actions">
          {hasActiveFilters && (
            <Button onClick={handleResetFilters} variant="neutral" size="md" className="clear-filters-btn">
              <X className="list-btn-icon" />
              Clear Filters
            </Button>
          )}
          <Button
            onClick={() => {
              if (onNewExperiment) {
                onNewExperiment();
              } else {
                setLocation('/profile');
              }
            }}
            variant="primary"
            size="md"
            className="new-experiment-btn"
          >
            <Plus className="list-btn-icon" />
            New Experiment
          </Button>
        </div>
      </div>

      {/* Filters Bar card */}
      <SurfaceCard className="filters-card">
        <div className="filters-grid">
          <FormField label="Patient Number">
            <TextInput
              type="text"
              value={filterPatientNumber}
              onChange={(e) => setFilterPatientNumber(e.target.value)}
            />
          </FormField>

          <FormField label="Age">
            <TextInput
              type="number"
              value={filterAge}
              onChange={(e) => setFilterAge(e.target.value)}
            />
          </FormField>

          <FormField label="Gender">
            <SearchableSelect
              value={filterGender}
              onChange={(val) => setFilterGender(val)}
              options={[
                { value: '', label: 'All Genders' },
                { value: 'male', label: 'Male' },
                { value: 'female', label: 'Female' },
                { value: 'other', label: 'Other' },
                { value: 'prefer-not', label: 'Prefer not to say' },
              ]}
              placeholder="Select or search gender..."
            />
          </FormField>

          <FormField label="Participant Status">
            <SearchableSelect
              value={filterStatus}
              onChange={(val) => setFilterStatus(val)}
              options={[
                { value: '', label: 'All Statuses' },
                { value: 'healthy', label: 'Healthy' },
                { value: 'pd', label: 'PD' },
              ]}
              placeholder="Select or search status..."
            />
          </FormField>

          <FormField label="Create date">
            <TextInput
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
            />
          </FormField>
        </div>
      </SurfaceCard>

      {/* Main content table card */}
      <SurfaceCard className="table-card" padding="none">
        {isLoading ? (
          <div className="table-loading-skeleton">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="skeleton-row">
                <div className="skeleton-cell w-1/4"></div>
                <div className="skeleton-cell w-1/12"></div>
                <div className="skeleton-cell w-1/6"></div>
                <div className="skeleton-cell w-1/6"></div>
                <div className="skeleton-cell w-1/6"></div>
                <div className="skeleton-cell w-1/12"></div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="table-error-state">
            <p className="error-message">{error}</p>
            <Button onClick={() => mutate()} variant="primary">
              Retry Connection
            </Button>
          </div>
        ) : filteredExperiments.length === 0 ? (
          <div className="table-empty-state">
            <Search className="list-empty-icon" />
            <h3 className="empty-title">No Experiments Found</h3>
            <p className="empty-description">
              {experiments.length === 0
                ? "No experiments have been saved yet. Go to 'New' to run an experiment."
                : "No experiments match the filter criteria. Try adjusting your inputs."}
            </p>
            {hasActiveFilters && (
              <Button onClick={handleResetFilters} variant="soft">
                Reset Filters
              </Button>
            )}
          </div>
        ) : (
          <>
            <div className="table-responsive-wrapper">
              <table className="experiments-table">
                <thead>
                  <tr>
                    <th>Patient Number</th>
                    <th>Age</th>
                    <th>Gender</th>
                    <th>Participant Status</th>
                    <th>Height &amp; Weight</th>
                    <th>Experiment Status</th>
                    <th>Created Date</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedExperiments.map((exp) => {
                    const calcAge = getCalculatedAge(exp.properties?.dateOfBirth);
                    const ageDisplay = calcAge !== null ? `${calcAge} yrs` : (exp.age !== null && exp.age !== undefined ? `${exp.age} yrs` : '—');
                    const participantStatus = exp.properties?.status || '—';
                    const expStatus = exp.properties?.experimentStatus || 'completed';
                    const gender = exp.properties?.gender || '—';
                    const dateFormatted = new Date(exp.createdAt).toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: 'numeric',
                      minute: 'numeric',
                    });

                    return (
                      <tr key={exp.id}>
                        <td className="table-cell-primary">
                          <button
                            onClick={() => setLocation(`/experiments/${exp.id}`)}
                            className="patient-link-btn"
                          >
                            {exp.patientNumber || exp.id.slice(0, 8) + '...'}
                          </button>
                        </td>
                        <td>{ageDisplay}</td>
                        <td className="table-cell-capitalize">{gender}</td>
                        <td>
                          <StatusBadge status={participantStatus} />
                        </td>
                        <td>
                          {exp.height || exp.weight ? (
                            <span>
                              {exp.height ? `${exp.height} cm` : '—'} / {exp.weight ? `${exp.weight} kg` : '—'}
                            </span>
                          ) : (
                            '—'
                          )}
                        </td>
                        <td>
                          <StatusBadge status={expStatus} />
                        </td>
                        <td className="table-cell-secondary">{dateFormatted}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            <div className="pagination-container">
              <div className="pagination-left">
                <div className="page-size-selector">
                  <span>Items per page:</span>
                  <select
                    value={pageSize}
                    onChange={(e) => handlePageSizeChange(Number(e.target.value))}
                    aria-label="Select page size"
                  >
                    <option value={5}>5</option>
                    <option value={10}>10</option>
                    <option value={20}>20</option>
                    <option value={50}>50</option>
                    <option value={100}>100</option>
                  </select>
                </div>
                <span className="pagination-info">
                  Showing {startItem}–{endItem} of {filteredExperiments.length} experiments
                </span>
              </div>

              <div className="pagination-right">
                <button
                  onClick={() => { setCurrentPage((p) => Math.max(1, p - 1)); mutate(); }}
                  disabled={currentPage === 1}
                  className="pagination-btn"
                  title="Previous Page"
                >
                  <ChevronLeft className="pagination-nav-icon" />
                  Prev
                </button>
                <span className="pagination-page-indicator">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  onClick={() => { setCurrentPage((p) => Math.min(totalPages, p + 1)); mutate(); }}
                  disabled={currentPage === totalPages || totalPages === 0}
                  className="pagination-btn"
                  title="Next Page"
                >
                  Next
                  <ChevronRight className="pagination-nav-icon" />
                </button>
              </div>
            </div>
          </>
        )}
      </SurfaceCard>
    </div>
  );
}
