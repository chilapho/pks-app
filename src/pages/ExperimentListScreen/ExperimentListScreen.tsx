import { useState, useEffect } from 'react';
import useSWR from 'swr';
import { useLocation } from 'wouter';
import { Trash2, X, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { SurfaceCard } from '../../components/SurfaceCard/SurfaceCard.tsx';
import { FormField, TextInput, SelectInput } from '../../components/FormField/FormField.tsx';
import { Button } from '../../components/Button/Button.tsx';
import { StatusBadge } from '../../components/StatusBadge/StatusBadge.tsx';
import { fetcher, API_BASE } from '../../lib/api.ts';
import { ConfirmModal } from '../../components/ConfirmModal/ConfirmModal.tsx';
import './ExperimentListScreen.css';

import type { Experiment, ExperimentPage } from '../../lib/types.ts';

export function ExperimentListScreen() {
  const [, setLocation] = useLocation();
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    experimentId: string | null;
  }>({
    isOpen: false,
    experimentId: null,
  });

  // SWR: fetch all experiments (large page size for client-side filtering).
  // Polls every 30 s to pick up changes from other operators.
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
  }, [filterAge, filterGender, filterStatus, filterDate]);

  // Delete an experiment confirmation trigger
  const showDeleteConfirm = (id: string) => {
    setDeleteModal({
      isOpen: true,
      experimentId: id,
    });
  };

  const executeDelete = async () => {
    const id = deleteModal.experimentId;
    if (!id) return;
    try {
      const response = await fetch(`${API_BASE}/experiments/${id}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        // Optimistically update cached data
        mutate(
          (prev) =>
            prev
              ? { ...prev, items: prev.items.filter((exp) => exp.id !== id) }
              : prev,
          { revalidate: false }
        );
        // Adjust page if current page becomes empty
        const newTotalFiltered = filteredExperiments.length - 1;
        const newMaxPage = Math.max(1, Math.ceil(newTotalFiltered / pageSize));
        if (currentPage > newMaxPage) {
          setCurrentPage(newMaxPage);
        }
      } else {
        alert('Failed to delete experiment.');
      }
    } catch (err) {
      console.error(err);
      alert('A network error occurred.');
    } finally {
      setDeleteModal({ isOpen: false, experimentId: null });
    }
  };

  const cancelDelete = () => {
    setDeleteModal({ isOpen: false, experimentId: null });
  };

  // Reset all filters
  const handleResetFilters = () => {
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

  // Client-side filtering logic
  const filteredExperiments = experiments.filter((exp) => {
    // 1. Age Filter (match exact or partial prefix if text)
    if (filterAge && exp.age !== null && exp.age !== undefined) {
      if (exp.age.toString() !== filterAge) return false;
    } else if (filterAge && exp.age === null) {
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
  });

  // Pagination calculation
  const totalPages = Math.ceil(filteredExperiments.length / pageSize);
  const startItem = filteredExperiments.length > 0 ? (currentPage - 1) * pageSize + 1 : 0;
  const endItem = Math.min(currentPage * pageSize, filteredExperiments.length);
  const paginatedExperiments = filteredExperiments.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const hasActiveFilters = !!(filterAge || filterGender || filterStatus || filterDate);

  return (
    <div className="experiment-list-container">
      {/* Header section with Title and Clear Filters */}
      <div className="list-header-row">
        <h1 className="list-title">List of Experiments</h1>
        <div className="header-actions">
          {hasActiveFilters && (
            <Button onClick={handleResetFilters} variant="neutral" size="md" className="clear-filters-btn">
              <X className="w-4 h-4" />
              Clear Filters
            </Button>
          )}
        </div>
      </div>

      {/* Filters Bar card */}
      <SurfaceCard className="filters-card">
        <div className="filters-grid">
          <FormField label="Age">
            <TextInput
              type="number"
              placeholder="e.g. 65"
              value={filterAge}
              onChange={(e) => setFilterAge(e.target.value)}
            />
          </FormField>

          <FormField label="Gender">
            <SelectInput
              value={filterGender}
              onChange={(e) => setFilterGender(e.target.value)}
            >
              <option value="">All Genders</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
              <option value="prefer-not">Prefer not to say</option>
            </SelectInput>
          </FormField>

          <FormField label="Participant Status">
            <SelectInput
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="healthy">Healthy</option>
              <option value="pd">PD</option>
            </SelectInput>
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
            <Search className="empty-icon" />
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
                    <th>Height &amp; Weight</th>
                    <th>Participant Status</th>
                    <th>Completed/Aborted</th>
                    <th>Created Date</th>
                    <th aria-label="Actions"></th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedExperiments.map((exp) => {
                    const participantStatus = exp.properties?.status || 'unknown';
                    const expStatus = exp.properties?.aborted ? 'aborted' : 'completed';
                    const gender = exp.properties?.gender || 'unknown';
                    const dateFormatted = new Date(exp.createdAt).toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    });

                    return (
                      <tr key={exp.id}>
                        <td className="font-semibold text-primary">
                          <button
                            onClick={() => setLocation(`/experiments/${exp.id}`)}
                            className="patient-link-btn"
                          >
                            {exp.patientNumber || exp.id.slice(0, 8) + '...'}
                          </button>
                        </td>
                        <td>{exp.age !== null ? `${exp.age} yrs` : '—'}</td>
                        <td className="capitalize">{gender}</td>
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
                          <StatusBadge status={participantStatus} />
                        </td>
                        <td>
                          <StatusBadge status={expStatus} />
                        </td>
                        <td className="text-secondary text-sm">{dateFormatted}</td>
                        <td className="action-cell">
                          <button
                            onClick={() => showDeleteConfirm(exp.id)}
                            className="delete-row-btn"
                            title="Delete Experiment"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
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
                  <ChevronLeft className="w-4.5 h-4.5" />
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
                  <ChevronRight className="w-4.5 h-4.5" />
                </button>
              </div>
            </div>
          </>
        )}
      </SurfaceCard>
      <ConfirmModal
        isOpen={deleteModal.isOpen}
        title="Delete Experiment"
        message="Are you sure you want to delete this experiment? All related exercises and recording data will be lost permanently."
        confirmLabel="Yes, Delete"
        cancelLabel="Cancel"
        onConfirm={executeDelete}
        onCancel={cancelDelete}
      />
    </div>
  );
}
