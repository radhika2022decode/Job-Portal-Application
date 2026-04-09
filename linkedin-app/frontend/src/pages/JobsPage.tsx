import React, { useState, useEffect } from 'react';
import { jobService } from '../services';
import { Job } from '../types';
import { formatDistanceToNow } from 'date-fns';
import './JobsPage.css';

const JobsPage = () => {
  const [tab, setTab] = useState<'browse' | 'saved' | 'applied' | 'post'>('browse');
  const [jobs, setJobs] = useState<Job[]>([]);
  const [savedJobs, setSavedJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [applyModal, setApplyModal] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [postForm, setPostForm] = useState({ title: '', company: '', location: '', description: '', employmentType: 'Full-time', experienceLevel: '', industry: '', salary: '' });
  const [postLoading, setPostLoading] = useState(false);

  useEffect(() => {
    loadJobs();
    jobService.getSaved().then(setSavedJobs).catch(() => {});
    jobService.getMyApplications().then(setApplications).catch(() => {});
  }, []);

  const loadJobs = async (q?: string) => {
    setLoading(true);
    try {
      const data = q ? await jobService.search(q) : await jobService.getAll();
      setJobs(data.content);
    } catch {}
    setLoading(false);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    loadJobs(search);
  };

  const handleSave = async (jobId: number) => {
    try {
      const job = jobs.find(j => j.id === jobId);
      if (job?.savedByCurrentUser) {
        await jobService.unsave(jobId);
        setJobs(prev => prev.map(j => j.id === jobId ? { ...j, savedByCurrentUser: false } : j));
        setSavedJobs(prev => prev.filter(j => j.id !== jobId));
      } else {
        await jobService.save(jobId);
        setJobs(prev => prev.map(j => j.id === jobId ? { ...j, savedByCurrentUser: true } : j));
        setSavedJobs(prev => {
          const full = jobs.find(j => j.id === jobId);
          return full ? [{ ...full, savedByCurrentUser: true }, ...prev] : prev;
        });
        alert('Successfully added to saved jobs!');
      }
    } catch (e: any) { alert(e.response?.data?.message || 'Error'); }
  };

  const handleApply = async () => {
    if (!selectedJob) return;
    try {
      await jobService.apply(selectedJob.id, { coverLetter });
      setJobs(prev => prev.map(j => j.id === selectedJob.id ? { ...j, appliedByCurrentUser: true } : j));
      setApplyModal(false); setCoverLetter('');
      alert('Application submitted successfully!');
      jobService.getMyApplications().then(setApplications).catch(() => {});
    } catch (e: any) { alert(e.response?.data?.message || 'Error'); }
  };

  const handlePostJob = async () => {
    if (!postForm.title || !postForm.company || !postForm.location) { alert('Please fill in required fields'); return; }
    setPostLoading(true);
    try {
      const newJob = await jobService.create(postForm);
      setJobs(prev => [newJob, ...prev]);
      setTab('browse');
      setPostForm({ title: '', company: '', location: '', description: '', employmentType: 'Full-time', experienceLevel: '', industry: '', salary: '' });
      alert('Job posted successfully!');
    } catch {}
    setPostLoading(false);
  };

  const statusBadge = (status: string) => {
    const map: any = { APPLIED: 'badge-blue', UNDER_REVIEW: 'badge-gray', INTERVIEW: 'badge-green', REJECTED: 'badge-red', ACCEPTED: 'badge-green', WITHDRAWN: 'badge-gray' };
    return <span className={`badge ${map[status] || 'badge-gray'}`}>{status.replace('_', ' ')}</span>;
  };

  return (
    <div className="jobs-page">
      <div className="jobs-tabs card">
        {[['browse','Browse Jobs'],['saved','Saved'],['applied','Applications'],['post','Post a Job']].map(([k,l]) => (
          <button key={k} className={`jobs-tab ${tab === k ? 'active' : ''}`} onClick={() => setTab(k as any)}>{l}</button>
        ))}
      </div>

      {tab === 'browse' && (
        <div className="jobs-layout">
          <div className="jobs-list-col">
            <form onSubmit={handleSearch} className="job-search card card-padded">
              <div style={{ display: 'flex', gap: 8 }}>
                <input className="form-input" style={{ flex: 1 }} value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 Search jobs, companies, locations..." />
                <button className="btn btn-primary" type="submit">Search</button>
              </div>
            </form>
            {loading ? <div style={{ textAlign: 'center', padding: 40 }}><span className="spinner" /></div>
              : jobs.length === 0 ? <div className="card card-padded" style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>No jobs found</div>
              : jobs.map(job => (
                <div key={job.id} className={`job-card card card-padded ${selectedJob?.id === job.id ? 'selected' : ''}`} onClick={() => setSelectedJob(job)}>
                  <div className="job-card-header">
                    <div>
                      <div className="job-title">{job.title}</div>
                      <div className="job-company">{job.company}</div>
                      <div className="job-meta">📍 {job.location} {job.employmentType && `· ${job.employmentType}`}</div>
                    </div>
                    <button className={`save-btn ${job.savedByCurrentUser ? 'saved' : ''}`} onClick={e => { e.stopPropagation(); handleSave(job.id); }}>
                      {job.savedByCurrentUser ? '🔖' : '🔗'}
                    </button>
                  </div>
                  {job.salary && <div className="job-salary">💰 {job.salary}</div>}
                  <div className="job-footer">
                    <span className="text-xs text-muted">{formatDistanceToNow(new Date(job.createdAt), { addSuffix: true })}</span>
                    {job.appliedByCurrentUser && <span className="badge badge-green">Applied</span>}
                  </div>
                </div>
              ))
            }
          </div>

          {selectedJob && (
            <div className="job-detail card card-padded">
              <div className="job-detail-header">
                <div>
                  <h2 className="job-detail-title">{selectedJob.title}</h2>
                  <p className="job-company">{selectedJob.company}</p>
                  <p className="job-meta">📍 {selectedJob.location} {selectedJob.employmentType && `· ${selectedJob.employmentType}`}</p>
                  {selectedJob.salary && <p className="job-salary">💰 {selectedJob.salary}</p>}
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-outline" onClick={() => handleSave(selectedJob.id)}>
                    {selectedJob.savedByCurrentUser ? 'Saved ✓' : 'Save'}
                  </button>
                  <button className="btn btn-primary" disabled={selectedJob.appliedByCurrentUser}
                    onClick={() => !selectedJob.appliedByCurrentUser && setApplyModal(true)}>
                    {selectedJob.appliedByCurrentUser ? 'Applied ✓' : 'Easy Apply'}
                  </button>
                </div>
              </div>
              <div className="divider" />
              {selectedJob.description && (
                <div className="job-section">
                  <h3>About the role</h3>
                  <p>{selectedJob.description}</p>
                </div>
              )}
              {selectedJob.qualifications && (
                <div className="job-section">
                  <h3>Qualifications</h3>
                  <p>{selectedJob.qualifications}</p>
                </div>
              )}
              {selectedJob.responsibilities && (
                <div className="job-section">
                  <h3>Responsibilities</h3>
                  <p>{selectedJob.responsibilities}</p>
                </div>
              )}
              {selectedJob.applicationDeadline && (
                <div className="job-section">
                  <h3>Application Deadline</h3>
                  <p>{selectedJob.applicationDeadline}</p>
                </div>
              )}
              <div className="job-section">
                <p className="text-xs text-muted">{selectedJob.applicationCount} applicants · Posted {formatDistanceToNow(new Date(selectedJob.createdAt), { addSuffix: true })}</p>
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'saved' && (
        <div>
          {savedJobs.length === 0
            ? <div className="card card-padded" style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>No saved jobs yet</div>
            : savedJobs.map(job => (
              <div key={job.id} className="job-card card card-padded" onClick={() => { setSelectedJob(job); setTab('browse'); }}>
                <div className="job-title">{job.title}</div>
                <div className="job-company">{job.company} · {job.location}</div>
                {job.employmentType && <div className="job-meta">{job.employmentType}</div>}
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
                  <span className="text-xs text-muted">{formatDistanceToNow(new Date(job.createdAt), { addSuffix: true })}</span>
                  <button className="btn btn-outline btn-sm" onClick={e => { e.stopPropagation(); handleSave(job.id); }}>Remove</button>
                </div>
              </div>
            ))
          }
        </div>
      )}

      {tab === 'applied' && (
        <div>
          {applications.length === 0
            ? <div className="card card-padded" style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>No applications yet</div>
            : applications.map((app: any) => (
              <div key={app.id} className="card card-padded" style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div className="job-title">{app.job?.title}</div>
                    <div className="job-company">{app.job?.company} · {app.job?.location}</div>
                    <div className="text-xs text-muted" style={{ marginTop: 4 }}>
                      Applied {app.appliedAt ? formatDistanceToNow(new Date(app.appliedAt), { addSuffix: true }) : ''}
                    </div>
                  </div>
                  {statusBadge(app.status)}
                </div>
              </div>
            ))
          }
        </div>
      )}

      {tab === 'post' && (
        <div className="card card-padded" style={{ maxWidth: 640 }}>
          <h2 style={{ marginBottom: 20, fontSize: 20, fontWeight: 700 }}>Post a Job</h2>
          {[['title','Job Title *'],['company','Company *'],['location','Location *'],['industry','Industry'],['salary','Salary Range']].map(([f,l]) => (
            <div className="form-group" key={f}>
              <label className="form-label">{l}</label>
              <input className="form-input" value={(postForm as any)[f]} onChange={e => setPostForm({ ...postForm, [f]: e.target.value })} />
            </div>
          ))}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Employment Type</label>
              <select className="form-input" value={postForm.employmentType} onChange={e => setPostForm({ ...postForm, employmentType: e.target.value })}>
                {['Full-time','Part-time','Contract','Internship','Remote'].map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Experience Level</label>
              <select className="form-input" value={postForm.experienceLevel} onChange={e => setPostForm({ ...postForm, experienceLevel: e.target.value })}>
                <option value="">Select...</option>
                {['Entry','Mid','Senior','Lead','Executive'].map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Job Description</label>
            <textarea className="form-input form-textarea" value={postForm.description} onChange={e => setPostForm({ ...postForm, description: e.target.value })} placeholder="Describe the role..." />
          </div>
          <button className="btn btn-primary" onClick={handlePostJob} disabled={postLoading}>
            {postLoading ? <span className="spinner" style={{width:16,height:16}}/> : 'Post Job'}
          </button>
        </div>
      )}

      {applyModal && selectedJob && (
        <div className="modal-overlay" onClick={() => setApplyModal(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Apply for {selectedJob.title}</h3>
              <button onClick={() => setApplyModal(false)}>×</button>
            </div>
            <div className="modal-body">
              <p style={{ marginBottom: 16, color: 'var(--text-secondary)' }}>{selectedJob.company} · {selectedJob.location}</p>
              <div className="form-group">
                <label className="form-label">Cover Letter (optional)</label>
                <textarea className="form-input form-textarea" value={coverLetter} onChange={e => setCoverLetter(e.target.value)}
                  placeholder="Why are you a great fit for this role?" style={{ minHeight: 130 }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button className="btn btn-ghost" onClick={() => setApplyModal(false)}>Cancel</button>
                <button className="btn btn-primary" onClick={handleApply}>Submit Application</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobsPage;
