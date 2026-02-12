import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faList,
  faFileAlt,
  faCheckCircle,
  faHourglassHalf,
  faExclamationCircle,
  faCalendarAlt,
  faSearch,
  faTimes,
  faUpload,
  faFolderOpen
} from "@fortawesome/free-solid-svg-icons";

interface Job {
  job_id: string;
  timestamp: string;
  filename: string;
  status: string;
}

export function JobsListPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/jobs`);
      if (!response.ok) throw new Error("Failed to fetch jobs");
      const data = await response.json();
      setJobs(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setSearchQuery(searchInput.trim());
  };

  const handleClear = () => {
    setSearchInput('');
    setSearchQuery('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSearch();
  };

  const filteredJobs = searchQuery
    ? jobs.filter(job => 
        job.filename.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : jobs;

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Completed': return faCheckCircle;
      case 'In Progress': return faHourglassHalf;
      default: return faExclamationCircle;
    }
  };

  const getStatusClass = (status: string) => {
    return status.toLowerCase().replace(' ', '-');
  };

  return (
    <div className="container fade-in">
      <div className="header">
        <h2>
          <FontAwesomeIcon icon={faList} style={{ marginRight: '0.75rem', color: 'var(--primary)' }} />
          Underwriting Jobs
        </h2>
        <div className="header-controls">
          <button onClick={() => navigate('/')} className="nav-button">
            <FontAwesomeIcon icon={faUpload} />
            Upload New
          </button>
        </div>
      </div>

      {loading ? (
        <div className="loading">Loading jobs...</div>
      ) : error ? (
        <div className="error-message">
          <p>{error}</p>
          <button onClick={fetchJobs} className="upload-button" style={{ width: 'auto', marginTop: '1rem' }}>
            Try Again
          </button>
        </div>
      ) : jobs.length === 0 ? (
        <div className="no-jobs">
          <FontAwesomeIcon icon={faFolderOpen} size="3x" style={{ color: 'var(--text-tertiary)', marginBottom: '1rem' }} />
          <p>You haven't uploaded any documents yet.</p>
          <button onClick={() => navigate('/')} className="upload-button" style={{ width: 'auto' }}>
            <FontAwesomeIcon icon={faUpload} />
            Upload Your First Document
          </button>
        </div>
      ) : (
        <>
          <div className="search-container">
            <div className="search-input-wrapper">
              <FontAwesomeIcon icon={faSearch} className="search-icon" />
              <input
                type="text"
                placeholder="Search by filename..."
                value={searchInput}
                onChange={e => setSearchInput(e.target.value)}
                onKeyDown={handleKeyDown}
                className="search-input"
              />
            </div>
            <button onClick={handleSearch} className="search-button">
              <FontAwesomeIcon icon={faSearch} />
              Search
            </button>
            <button onClick={handleClear} className="clear-button">
              <FontAwesomeIcon icon={faTimes} />
              Clear
            </button>
          </div>

          <div className="jobs-list">
            {filteredJobs.map((job) => (
              <div
                key={job.job_id}
                className="job-card"
                onClick={() => navigate(`/jobs/${job.job_id}`)}
              >
                <div className="job-icon">
                  <FontAwesomeIcon icon={faFileAlt} />
                </div>
                <div className="job-details">
                  <div className="job-filename">{job.filename}</div>
                  <div className="job-meta">
                    <span className="job-date">
                      <FontAwesomeIcon icon={faCalendarAlt} />
                      {formatDate(job.timestamp)}
                    </span>
                    <span className={`job-status ${getStatusClass(job.status)}`}>
                      <FontAwesomeIcon icon={getStatusIcon(job.status)} />
                      {job.status}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}