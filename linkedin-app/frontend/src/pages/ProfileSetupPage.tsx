import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { userService } from '../services';
import { useAuth } from '../context/AuthContext';
import './ProfileSetupPage.css';

const steps = ['Basic Info', 'Experience', 'Education', 'Skills'];

const ProfileSetupPage = () => {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);

  const [profile, setProfile] = useState({ headline: '', location: '', summary: '' });
  const [exp, setExp] = useState({ title: '', company: '', location: '', employmentType: 'Full-time', startDate: '', currentlyWorking: false, description: '' });
  const [edu, setEdu] = useState({ school: '', degree: '', fieldOfStudy: '', startDate: '', endDate: '', grade: '' });
  const [skillName, setSkillName] = useState('');
  const [addedSkills, setAddedSkills] = useState<string[]>([]);

  const handleSkipAll = () => navigate('/feed');

  const handleProfileSave = async () => {
    if (!profile.headline && !profile.location) { setStep(1); return; }
    setLoading(true);
    try {
      const updated = await userService.updateProfile(profile);
      updateUser(updated);
    } catch (e) {}
    setLoading(false);
    setStep(1);
  };

  const handleExpSave = async () => {
    if (!exp.title || !exp.company) { setStep(2); return; }
    setLoading(true);
    try { await userService.addExperience({ ...exp, startDate: exp.startDate || undefined }); } catch (e) {}
    setLoading(false);
    setStep(2);
  };

  const handleEduSave = async () => {
    if (!edu.school) { setStep(3); return; }
    setLoading(true);
    try { await userService.addEducation({ ...edu }); } catch (e) {}
    setLoading(false);
    setStep(3);
  };

  const handleAddSkill = async () => {
    if (!skillName.trim()) return;
    setLoading(true);
    try {
      await userService.addSkill({ name: skillName.trim() });
      setAddedSkills([...addedSkills, skillName.trim()]);
      setSkillName('');
    } catch (e) {}
    setLoading(false);
  };

  const handleFinish = () => {
    alert('Profile setup is complete! You can access and edit your profile at any time.');
    navigate('/feed');
  };

  return (
    <div className="setup-page">
      <div className="setup-header">
        <div className="setup-logo">
          <svg viewBox="0 0 24 24" fill="#0a66c2" width="32" height="32">
            <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
          </svg>
          <span>LinkedIn</span>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={handleSkipAll}>Skip setup</button>
      </div>

      <div className="setup-container">
        <div className="setup-progress">
          {steps.map((s, i) => (
            <div key={s} className={`setup-step ${i === step ? 'active' : ''} ${i < step ? 'done' : ''}`}>
              <div className="step-circle">{i < step ? '✓' : i + 1}</div>
              <span>{s}</span>
            </div>
          ))}
        </div>

        <div className="setup-card card card-padded">
          {step === 0 && (
            <div>
              <h2>Let's start with your basic info</h2>
              <p className="text-secondary mt-1 mb-4">Help others know who you are professionally</p>
              <div className="form-group">
                <label className="form-label">Professional Headline</label>
                <input className="form-input" value={profile.headline}
                  onChange={e => setProfile({ ...profile, headline: e.target.value })}
                  placeholder="e.g. Software Engineer at Google" />
              </div>
              <div className="form-group">
                <label className="form-label">Location</label>
                <input className="form-input" value={profile.location}
                  onChange={e => setProfile({ ...profile, location: e.target.value })}
                  placeholder="e.g. Bengaluru, Karnataka" />
              </div>
              <div className="form-group">
                <label className="form-label">Summary</label>
                <textarea className="form-input form-textarea" value={profile.summary}
                  onChange={e => setProfile({ ...profile, summary: e.target.value })}
                  placeholder="Write a compelling summary about yourself..." />
              </div>
              <div className="setup-actions">
                <button className="btn btn-ghost" onClick={() => setStep(1)}>Skip</button>
                <button className="btn btn-primary" onClick={handleProfileSave} disabled={loading}>
                  {loading ? <span className="spinner" style={{width:16,height:16}}/> : 'Save & Continue'}
                </button>
              </div>
            </div>
          )}

          {step === 1 && (
            <div>
              <h2>Add your experience</h2>
              <p className="text-secondary mt-1 mb-4">Share your professional journey</p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label className="form-label">Job Title</label>
                  <input className="form-input" value={exp.title}
                    onChange={e => setExp({ ...exp, title: e.target.value })} placeholder="e.g. Software Engineer" />
                </div>
                <div className="form-group">
                  <label className="form-label">Company</label>
                  <input className="form-input" value={exp.company}
                    onChange={e => setExp({ ...exp, company: e.target.value })} placeholder="e.g. Google" />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label className="form-label">Employment Type</label>
                  <select className="form-input" value={exp.employmentType}
                    onChange={e => setExp({ ...exp, employmentType: e.target.value })}>
                    {['Full-time','Part-time','Internship','Contract','Freelance','Self-employed'].map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Location</label>
                  <input className="form-input" value={exp.location}
                    onChange={e => setExp({ ...exp, location: e.target.value })} placeholder="e.g. Remote" />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Start Date</label>
                <input className="form-input" type="date" value={exp.startDate}
                  onChange={e => setExp({ ...exp, startDate: e.target.value })} />
              </div>
              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                  <input type="checkbox" checked={exp.currentlyWorking}
                    onChange={e => setExp({ ...exp, currentlyWorking: e.target.checked })} />
                  <span className="form-label" style={{ margin: 0 }}>I currently work here</span>
                </label>
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-input form-textarea" value={exp.description}
                  onChange={e => setExp({ ...exp, description: e.target.value })}
                  placeholder="Describe your responsibilities..." />
              </div>
              <div className="setup-actions">
                <button className="btn btn-ghost" onClick={() => setStep(2)}>Skip</button>
                <button className="btn btn-primary" onClick={handleExpSave} disabled={loading}>
                  {loading ? <span className="spinner" style={{width:16,height:16}}/> : 'Save & Continue'}
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2>Add your education</h2>
              <p className="text-secondary mt-1 mb-4">Let people know where you studied</p>
              <div className="form-group">
                <label className="form-label">School / University</label>
                <input className="form-input" value={edu.school}
                  onChange={e => setEdu({ ...edu, school: e.target.value })} placeholder="e.g. IIT Bombay" />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label className="form-label">Degree</label>
                  <input className="form-input" value={edu.degree}
                    onChange={e => setEdu({ ...edu, degree: e.target.value })} placeholder="e.g. B.Tech" />
                </div>
                <div className="form-group">
                  <label className="form-label">Field of Study</label>
                  <input className="form-input" value={edu.fieldOfStudy}
                    onChange={e => setEdu({ ...edu, fieldOfStudy: e.target.value })} placeholder="e.g. Computer Science" />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label className="form-label">Start Year</label>
                  <input className="form-input" type="date" value={edu.startDate}
                    onChange={e => setEdu({ ...edu, startDate: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">End Year</label>
                  <input className="form-input" type="date" value={edu.endDate}
                    onChange={e => setEdu({ ...edu, endDate: e.target.value })} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Grade / CGPA</label>
                <input className="form-input" value={edu.grade}
                  onChange={e => setEdu({ ...edu, grade: e.target.value })} placeholder="e.g. 8.5 CGPA" />
              </div>
              <div className="setup-actions">
                <button className="btn btn-ghost" onClick={() => setStep(3)}>Skip</button>
                <button className="btn btn-primary" onClick={handleEduSave} disabled={loading}>
                  {loading ? <span className="spinner" style={{width:16,height:16}}/> : 'Save & Continue'}
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h2>Add your skills</h2>
              <p className="text-secondary mt-1 mb-4">Show what you're good at</p>
              <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                <input className="form-input" style={{ flex: 1 }} value={skillName}
                  onChange={e => setSkillName(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleAddSkill()}
                  placeholder="e.g. React, Java, SQL..." />
                <button className="btn btn-outline" onClick={handleAddSkill} disabled={loading}>Add</button>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 24 }}>
                {addedSkills.map(s => (
                  <span key={s} className="badge badge-blue" style={{ fontSize: 13, padding: '4px 12px' }}>{s}</span>
                ))}
              </div>
              <div className="setup-actions">
                <button className="btn btn-ghost" onClick={handleFinish}>Skip</button>
                <button className="btn btn-primary" onClick={handleFinish}>Finish Setup</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfileSetupPage;
