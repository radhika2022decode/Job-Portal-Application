import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { userService, connectionService, postService } from '../services';
import { useAuth } from '../context/AuthContext';
import { User, Post, Experience, Education, Skill } from '../types';
import Avatar from '../components/common/Avatar';
import PostCard from '../components/posts/PostCard';
import './ProfilePage.css';

const Modal: React.FC<{ title: string; onClose: () => void; children: React.ReactNode }> = ({ title, onClose, children }) => (
  <div className="modal-overlay" onClick={onClose}>
    <div className="modal-box" onClick={e => e.stopPropagation()}>
      <div className="modal-header"><h3>{title}</h3><button onClick={onClose}>×</button></div>
      <div className="modal-body">{children}</div>
    </div>
  </div>
);

const ProfilePage = () => {
  const { id } = useParams();
  const { user: currentUser, updateUser } = useAuth();
  const profileId = id ? parseInt(id) : currentUser?.id;
  const isOwn = profileId === currentUser?.id;

  const [profile, setProfile] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'posts' | 'about'>('posts');

  // Modals
  const [editProfile, setEditProfile] = useState(false);
  const [addExpModal, setAddExpModal] = useState(false);
  const [addEduModal, setAddEduModal] = useState(false);
  const [addSkillModal, setAddSkillModal] = useState(false);

  // Forms
  const [profileForm, setProfileForm] = useState({ firstName: '', lastName: '', headline: '', location: '', summary: '', phone: '' });
  const [expForm, setExpForm] = useState({ title: '', company: '', location: '', employmentType: 'Full-time', startDate: '', currentlyWorking: false, description: '' });
  const [eduForm, setEduForm] = useState({ school: '', degree: '', fieldOfStudy: '', startDate: '', endDate: '', grade: '' });
  const [skillName, setSkillName] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!profileId) return;
    setLoading(true);
    Promise.all([
      userService.getById(profileId),
      postService.getUserPosts(profileId)
    ]).then(([u, p]) => {
      setProfile(u);
      setPosts(p);
      if (isOwn) setProfileForm({ firstName: u.firstName, lastName: u.lastName, headline: u.headline || '', location: u.location || '', summary: u.summary || '', phone: u.phone || '' });
    }).catch(() => {}).finally(() => setLoading(false));
  }, [profileId, isOwn]);

  const handleConnect = async () => {
    if (!profile) return;
    try {
      if (profile.connectionStatus === 'NONE') {
        await connectionService.send(profile.id);
        setProfile({ ...profile, connectionStatus: 'PENDING_SENT' });
      }
    } catch (e: any) { alert(e.response?.data?.message || 'Error'); }
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      const updated = await userService.updateProfile(profileForm);
      setProfile(updated);
      if (isOwn) updateUser(updated);
      setEditProfile(false);
    } catch {}
    setSaving(false);
  };

  const handleSaveExp = async () => {
    setSaving(true);
    try {
      await userService.addExperience(expForm);
      const updated = await userService.getById(profileId!);
      setProfile(updated);
      if (isOwn) updateUser(updated);
      setAddExpModal(false);
      setExpForm({ title: '', company: '', location: '', employmentType: 'Full-time', startDate: '', currentlyWorking: false, description: '' });
    } catch {}
    setSaving(false);
  };

  const handleDeleteExp = async (expId: number) => {
    if (!window.confirm('Delete this experience?')) return;
    try {
      await userService.deleteExperience(expId);
      const updated = await userService.getById(profileId!);
      setProfile(updated);
      if (isOwn) updateUser(updated);
    } catch {}
  };

  const handleSaveEdu = async () => {
    setSaving(true);
    try {
      await userService.addEducation(eduForm);
      const updated = await userService.getById(profileId!);
      setProfile(updated);
      if (isOwn) updateUser(updated);
      setAddEduModal(false);
      setEduForm({ school: '', degree: '', fieldOfStudy: '', startDate: '', endDate: '', grade: '' });
    } catch {}
    setSaving(false);
  };

  const handleDeleteEdu = async (eduId: number) => {
    if (!window.confirm('Delete this education?')) return;
    try {
      await userService.deleteEducation(eduId);
      const updated = await userService.getById(profileId!);
      setProfile(updated);
      if (isOwn) updateUser(updated);
    } catch {}
  };

  const handleAddSkill = async () => {
    if (!skillName.trim()) return;
    setSaving(true);
    try {
      await userService.addSkill({ name: skillName.trim() });
      const updated = await userService.getById(profileId!);
      setProfile(updated);
      if (isOwn) updateUser(updated);
      setSkillName('');
    } catch (e: any) { alert(e.response?.data?.message || 'Error'); }
    setSaving(false);
  };

  const handleDeleteSkill = async (skillId: number) => {
    try {
      await userService.deleteSkill(skillId);
      const updated = await userService.getById(profileId!);
      setProfile(updated);
      if (isOwn) updateUser(updated);
    } catch {}
  };

  const handleProfilePicUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    try {
      const updated = await userService.uploadProfilePicture(file);
      setProfile(updated); if (isOwn) updateUser(updated);
    } catch {}
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    try {
      const updated = await userService.uploadCoverImage(file);
      setProfile(updated); if (isOwn) updateUser(updated);
    } catch {}
  };

  const getConnBtnLabel = () => {
    switch (profile?.connectionStatus) {
      case 'ACCEPTED': return 'Connected';
      case 'PENDING_SENT': return 'Pending';
      case 'PENDING_RECEIVED': return 'Respond';
      default: return 'Connect';
    }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: 60 }}><span className="spinner" /></div>;
  if (!profile) return <div className="card card-padded">Profile not found</div>;

  return (
    <div className="profile-layout">
      <div className="profile-main">
        {/* Header card */}
        <div className="card profile-header-card">
          <div className="profile-cover">
            {profile.coverImage
              ? <img src={profile.coverImage.startsWith('http') ? profile.coverImage : `http://localhost:8080/api${profile.coverImage}`} alt="cover" />
              : <div className="profile-cover-placeholder" />}
            {isOwn && (
              <label className="cover-upload-btn">
                <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34a1 1 0 00-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>
                <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleCoverUpload} />
              </label>
            )}
          </div>
          <div className="profile-info-row">
            <div className="profile-avatar-wrap">
              <Avatar user={profile} size="2xl" className="profile-avatar-img" />
              {isOwn && (
                <label className="avatar-upload-btn">
                  <svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34a1 1 0 00-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>
                  <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleProfilePicUpload} />
                </label>
              )}
            </div>
            <div className="profile-info">
              <h1>{profile.firstName} {profile.lastName}</h1>
              {profile.headline && <p className="profile-headline">{profile.headline}</p>}
              {profile.location && <p className="profile-location">📍 {profile.location}</p>}
              <p className="profile-connections">{profile.connectionCount || 0} connections</p>
            </div>
            <div className="profile-actions">
              {isOwn ? (
                <button className="btn btn-outline" onClick={() => setEditProfile(true)}>Edit profile</button>
              ) : (
                <button
                  className={`btn ${profile.connectionStatus === 'ACCEPTED' ? 'btn-ghost' : 'btn-primary'}`}
                  onClick={handleConnect}
                  disabled={profile.connectionStatus === 'PENDING_SENT' || profile.connectionStatus === 'ACCEPTED'}>
                  {getConnBtnLabel()}
                </button>
              )}
            </div>
          </div>
          {profile.summary && <div className="profile-summary"><p>{profile.summary}</p></div>}
        </div>

        {/* Tabs */}
        <div className="profile-tabs">
          <button className={`profile-tab ${activeTab === 'posts' ? 'active' : ''}`} onClick={() => setActiveTab('posts')}>Posts</button>
          <button className={`profile-tab ${activeTab === 'about' ? 'active' : ''}`} onClick={() => setActiveTab('about')}>About</button>
        </div>

        {activeTab === 'posts' && (
          <div>
            {posts.length === 0
              ? <div className="card card-padded" style={{ color: 'var(--text-secondary)', textAlign: 'center' }}>No posts yet</div>
              : posts.map(p => <PostCard key={p.id} post={p} onUpdate={u => setPosts(prev => prev.map(x => x.id === u.id ? u : x))} onDelete={id => setPosts(prev => prev.filter(x => x.id !== id))} />)
            }
          </div>
        )}

        {activeTab === 'about' && (
          <div>
            {/* Experience */}
            <div className="card card-padded profile-section">
              <div className="section-header">
                <h2>Experience</h2>
                {isOwn && <button className="btn btn-ghost btn-sm" onClick={() => setAddExpModal(true)}>+ Add</button>}
              </div>
              {(profile.experiences || []).length === 0
                ? <p className="text-secondary text-sm">No experience added yet.</p>
                : (profile.experiences || []).map((exp: Experience) => (
                  <div key={exp.id} className="profile-item">
                    <div className="profile-item-icon">💼</div>
                    <div className="profile-item-content">
                      <div className="profile-item-title">{exp.title}</div>
                      <div className="profile-item-sub">{exp.company} · {exp.employmentType}</div>
                      {exp.location && <div className="profile-item-meta">{exp.location}</div>}
                      {exp.startDate && <div className="profile-item-meta">{exp.startDate.slice(0, 7)} — {exp.currentlyWorking ? 'Present' : exp.endDate?.slice(0, 7) || ''}</div>}
                      {exp.description && <p className="profile-item-desc">{exp.description}</p>}
                    </div>
                    {isOwn && <button className="item-delete-btn" onClick={() => handleDeleteExp(exp.id)}>×</button>}
                  </div>
                ))}
            </div>

            {/* Education */}
            <div className="card card-padded profile-section">
              <div className="section-header">
                <h2>Education</h2>
                {isOwn && <button className="btn btn-ghost btn-sm" onClick={() => setAddEduModal(true)}>+ Add</button>}
              </div>
              {(profile.educations || []).length === 0
                ? <p className="text-secondary text-sm">No education added yet.</p>
                : (profile.educations || []).map((edu: Education) => (
                  <div key={edu.id} className="profile-item">
                    <div className="profile-item-icon">🎓</div>
                    <div className="profile-item-content">
                      <div className="profile-item-title">{edu.school}</div>
                      <div className="profile-item-sub">{edu.degree} {edu.fieldOfStudy ? `· ${edu.fieldOfStudy}` : ''}</div>
                      {edu.grade && <div className="profile-item-meta">Grade: {edu.grade}</div>}
                      {edu.startDate && <div className="profile-item-meta">{edu.startDate.slice(0, 7)} — {edu.endDate?.slice(0, 7) || 'Present'}</div>}
                    </div>
                    {isOwn && <button className="item-delete-btn" onClick={() => handleDeleteEdu(edu.id)}>×</button>}
                  </div>
                ))}
            </div>

            {/* Skills */}
            <div className="card card-padded profile-section">
              <div className="section-header">
                <h2>Skills</h2>
                {isOwn && <button className="btn btn-ghost btn-sm" onClick={() => setAddSkillModal(true)}>+ Add</button>}
              </div>
              {(profile.skills || []).length === 0
                ? <p className="text-secondary text-sm">No skills added yet.</p>
                : <div className="skills-grid">
                  {(profile.skills || []).map((skill: Skill) => (
                    <div key={skill.id} className="skill-chip">
                      {skill.name}
                      {isOwn && <button onClick={() => handleDeleteSkill(skill.id)}>×</button>}
                    </div>
                  ))}
                </div>
              }
            </div>
          </div>
        )}
      </div>

      {/* Edit Profile Modal */}
      {editProfile && (
        <Modal title="Edit Profile" onClose={() => setEditProfile(false)}>
          {(['firstName','lastName','headline','location','phone'] as const).map(f => (
            <div className="form-group" key={f}>
              <label className="form-label">{f.charAt(0).toUpperCase() + f.slice(1).replace(/([A-Z])/g, ' $1')}</label>
              <input className="form-input" value={(profileForm as any)[f]}
                onChange={e => setProfileForm({ ...profileForm, [f]: e.target.value })} />
            </div>
          ))}
          <div className="form-group">
            <label className="form-label">Summary</label>
            <textarea className="form-input form-textarea" value={profileForm.summary}
              onChange={e => setProfileForm({ ...profileForm, summary: e.target.value })} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <button className="btn btn-ghost" onClick={() => setEditProfile(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSaveProfile} disabled={saving}>Save</button>
          </div>
        </Modal>
      )}

      {/* Add Experience Modal */}
      {addExpModal && (
        <Modal title="Add Experience" onClose={() => setAddExpModal(false)}>
          {[['title','Job Title'],['company','Company'],['location','Location']].map(([f,l]) => (
            <div className="form-group" key={f}>
              <label className="form-label">{l}</label>
              <input className="form-input" value={(expForm as any)[f]} onChange={e => setExpForm({ ...expForm, [f]: e.target.value })} />
            </div>
          ))}
          <div className="form-group">
            <label className="form-label">Employment Type</label>
            <select className="form-input" value={expForm.employmentType} onChange={e => setExpForm({ ...expForm, employmentType: e.target.value })}>
              {['Full-time','Part-time','Internship','Contract','Freelance'].map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Start Date</label>
            <input className="form-input" type="date" value={expForm.startDate} onChange={e => setExpForm({ ...expForm, startDate: e.target.value })} />
          </div>
          <div className="form-group">
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
              <input type="checkbox" checked={expForm.currentlyWorking} onChange={e => setExpForm({ ...expForm, currentlyWorking: e.target.checked })} />
              <span className="form-label" style={{ margin: 0 }}>I currently work here</span>
            </label>
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="form-input form-textarea" value={expForm.description} onChange={e => setExpForm({ ...expForm, description: e.target.value })} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <button className="btn btn-ghost" onClick={() => setAddExpModal(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSaveExp} disabled={saving}>Save</button>
          </div>
        </Modal>
      )}

      {/* Add Education Modal */}
      {addEduModal && (
        <Modal title="Add Education" onClose={() => setAddEduModal(false)}>
          {[['school','School'],['degree','Degree'],['fieldOfStudy','Field of Study'],['grade','Grade/CGPA']].map(([f,l]) => (
            <div className="form-group" key={f}>
              <label className="form-label">{l}</label>
              <input className="form-input" value={(eduForm as any)[f]} onChange={e => setEduForm({ ...eduForm, [f]: e.target.value })} />
            </div>
          ))}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {[['startDate','Start Date'],['endDate','End Date']].map(([f,l]) => (
              <div className="form-group" key={f}>
                <label className="form-label">{l}</label>
                <input className="form-input" type="date" value={(eduForm as any)[f]} onChange={e => setEduForm({ ...eduForm, [f]: e.target.value })} />
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <button className="btn btn-ghost" onClick={() => setAddEduModal(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSaveEdu} disabled={saving}>Save</button>
          </div>
        </Modal>
      )}

      {/* Add Skill Modal */}
      {addSkillModal && (
        <Modal title="Add Skill" onClose={() => setAddSkillModal(false)}>
          <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
            <input className="form-input" style={{ flex: 1 }} value={skillName}
              onChange={e => setSkillName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAddSkill()}
              placeholder="e.g. React, Java, SQL" />
            <button className="btn btn-primary" onClick={handleAddSkill} disabled={saving}>Add</button>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {(profile.skills || []).map((s: Skill) => (
              <span key={s.id} className="skill-chip">{s.name} <button onClick={() => handleDeleteSkill(s.id)}>×</button></span>
            ))}
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
            <button className="btn btn-outline" onClick={() => setAddSkillModal(false)}>Done</button>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default ProfilePage;
