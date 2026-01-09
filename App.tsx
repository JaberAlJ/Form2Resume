
import React, { useState, useMemo } from 'react';
import { 
  FileText, 
  Download, 
  ChevronUp, 
  ChevronDown, 
  Plus, 
  Trash2, 
  Layout, 
  User, 
  GraduationCap, 
  Briefcase, 
  FolderKanban, 
  Wrench,
  ToggleLeft,
  ToggleRight,
  Eye,
  Maximize2,
  Minimize2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Settings2,
  PenLine,
  Award,
  BookOpen,
  HeartHandshake,
  ShieldCheck,
  Users,
  Palette,
  Type,
  AlignLeft,
  Square,
  AlertCircle,
  CalendarDays
} from 'lucide-react';
import { INITIAL_RESUME_DATA } from './constants';
import { ResumeData, SectionType, StyleConfig } from './types';
import ResumePreview from './components/ResumePreview';
import { exportToHtml, printToPdf } from './utils/export';

// Validation Helpers
const validateEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const validateUrl = (url: string) => {
  if (!url) return true;
  try { 
    const testUrl = url.startsWith('http') ? url : `https://${url}`;
    new URL(testUrl); 
    return true; 
  } catch { return false; }
};

const App: React.FC = () => {
  const [data, setData] = useState<ResumeData>(INITIAL_RESUME_DATA);
  const [activeTab, setActiveTab] = useState<'edit' | 'preview' | 'split'>('split');
  const [sidebarTab, setSidebarTab] = useState<'content' | 'layout' | 'styles'>('content');
  const [zoom, setZoom] = useState(1);

  // Derived Validation State
  const errors = useMemo(() => {
    const e: any = { 
      header: {}, 
      education: [], 
      experience: [], 
      projects: [], 
      certifications: [], 
      leadership: [], 
      honors: [], 
      publications: [], 
      volunteer: [], 
      skills: [] 
    };
    
    // Header
    if (!data.header.fullName.trim()) e.header.fullName = "Required";
    if (!data.header.location.trim()) e.header.location = "Required";
    if (!data.header.phone.trim()) e.header.phone = "Required";
    if (!data.header.email.trim()) e.header.email = "Required";
    else if (!validateEmail(data.header.email)) e.header.email = "Invalid format";
    
    e.header.links = data.header.links.map(l => ({
      url: l.url && !validateUrl(l.url) ? "Invalid URL" : ""
    }));

    // Education
    e.education = data.education.map(item => ({
      university: !item.university.trim() ? "Required" : "",
      degree: !item.degree.trim() ? "Required" : "",
      graduationDate: !item.graduationDate.trim() ? "Required" : ""
    }));

    // Experience
    e.experience = data.experience.map(item => ({
      jobTitle: !item.jobTitle.trim() ? "Required" : "",
      organization: !item.organization.trim() ? "Required" : "",
      startDate: !item.startDate.trim() ? "Required" : ""
    }));

    // Projects
    e.projects = data.projects.map(item => ({
      title: !item.title.trim() ? "Required" : "",
      startDate: !item.startDate.trim() ? "Required" : ""
    }));

    // Certifications
    e.certifications = data.certifications.map(item => ({
      name: !item.name.trim() ? "Required" : "",
      organization: !item.organization.trim() ? "Required" : "",
      date: !item.date.trim() ? "Required" : ""
    }));

    // Leadership
    e.leadership = data.leadership.map(item => ({
      role: !item.role.trim() ? "Required" : "",
      organization: !item.organization.trim() ? "Required" : "",
      startDate: !item.startDate.trim() ? "Required" : ""
    }));

    // Honors
    e.honors = data.honors.map(item => ({
      name: !item.name.trim() ? "Required" : "",
      organization: !item.organization.trim() ? "Required" : "",
      year: !item.year.trim() ? "Required" : ""
    }));

    // Publications
    e.publications = data.publications.map(item => ({
      title: !item.title.trim() ? "Required" : "",
      authors: !item.authors.trim() ? "Required" : "",
      year: !item.year.trim() ? "Required" : ""
    }));

    // Volunteer
    e.volunteer = data.volunteer.map(item => ({
      role: !item.role.trim() ? "Required" : "",
      organization: !item.organization.trim() ? "Required" : "",
      startDate: !item.startDate.trim() ? "Required" : ""
    }));

    // Skills
    e.skills = data.skills.map(item => ({
      label: !item.label.trim() ? "Required" : "",
      skills: !item.skills.trim() ? "Required" : ""
    }));

    return e;
  }, [data]);

  const hasAnyErrors = useMemo(() => {
    const check = (obj: any): boolean => {
      if (typeof obj === 'string') return obj !== "";
      if (Array.isArray(obj)) return obj.some(check);
      if (typeof obj === 'object' && obj !== null) return Object.values(obj).some(check);
      return false;
    };
    return check(errors);
  }, [errors]);

  const updateHeader = (field: string, value: string) => {
    setData(prev => ({
      ...prev,
      header: { ...prev.header, [field]: value }
    }));
  };

  const addHeaderLink = () => {
    const newId = Math.random().toString(36).substr(2, 9);
    setData(prev => ({
      ...prev,
      header: { ...prev.header, links: [...prev.header.links, { id: newId, label: '', url: '' }] }
    }));
  };

  const updateHeaderLink = (id: string, field: 'label' | 'url', value: string) => {
    setData(prev => ({
      ...prev,
      header: {
        ...prev.header,
        links: prev.header.links.map(link => link.id === id ? { ...link, [field]: value } : link)
      }
    }));
  };

  const removeHeaderLink = (id: string) => {
    setData(prev => ({
      ...prev,
      header: {
        ...prev.header,
        links: prev.header.links.filter(link => link.id !== id)
      }
    }));
  };

  const toggleSection = (section: SectionType) => {
    setData(prev => ({
      ...prev,
      enabledSections: {
        ...prev.enabledSections,
        [section]: !prev.enabledSections[section]
      }
    }));
  };

  const moveSection = (index: number, direction: 'up' | 'down') => {
    const newOrder = [...data.sectionOrder];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    const movingType = newOrder[index];
    const isSpecialSection = ['certifications', 'leadership', 'honors', 'publications', 'volunteer'].includes(movingType);
    
    if (targetIndex >= 0 && targetIndex < newOrder.length) {
      if (isSpecialSection && targetIndex === 0 && newOrder[targetIndex] === 'education') return;
      [newOrder[index], newOrder[targetIndex]] = [newOrder[targetIndex], newOrder[index]];
      setData(prev => ({ ...prev, sectionOrder: newOrder }));
    }
  };

  const updateStyle = (field: keyof StyleConfig, value: any) => {
    setData(prev => ({
      ...prev,
      style: { ...prev.style, [field]: value }
    }));
  };

  const addEntry = (section: keyof Omit<ResumeData, 'header' | 'enabledSections' | 'sectionOrder' | 'skills' | 'style'>) => {
    const newId = Math.random().toString(36).substr(2, 9);
    let newEntry: any;
    switch (section) {
      case 'education': newEntry = { id: newId, university: '', college: '', degree: '', major: '', graduationDate: '', gpa: '', coursework: '' }; break;
      case 'experience': newEntry = { id: newId, jobTitle: '', organization: '', location: '', startDate: '', endDate: '', bullets: [''] }; break;
      case 'projects': newEntry = { id: newId, title: '', organization: '', startDate: '', endDate: '', bullets: [''] }; break;
      case 'certifications': newEntry = { id: newId, name: '', organization: '', date: '', expirationDate: '' }; break;
      case 'leadership':
      case 'volunteer': newEntry = { id: newId, role: '', organization: '', location: '', startDate: '', endDate: '', bullets: [''] }; break;
      case 'honors': newEntry = { id: newId, name: '', organization: '', year: '', description: '' }; break;
      case 'publications': newEntry = { id: newId, title: '', authors: '', journal: '', year: '', doi: '' }; break;
    }
    setData(prev => ({ ...prev, [section]: [...(prev[section] as any[]), newEntry] }));
  };

  const removeEntry = (section: keyof ResumeData, id: string) => {
    setData(prev => ({ ...prev, [section]: (prev[section] as any[]).filter(item => item.id !== id) }));
  };

  const updateEntry = (section: keyof ResumeData, id: string, field: string, value: any) => {
    setData(prev => ({ ...prev, [section]: (prev[section] as any[]).map(item => item.id === id ? { ...item, [field]: value } : item) }));
  };

  const addBullet = (section: 'experience' | 'projects' | 'leadership' | 'volunteer', entryId: string) => {
    setData(prev => ({ ...prev, [section]: (prev[section] as any[]).map(item => item.id === entryId ? { ...item, bullets: [...item.bullets, ''] } : item) }));
  };

  const updateBullet = (section: 'experience' | 'projects' | 'leadership' | 'volunteer', entryId: string, bulletIndex: number, value: string) => {
    setData(prev => ({ ...prev, [section]: (prev[section] as any[]).map(item => item.id === entryId ? { ...item, bullets: item.bullets.map((b: string, i: number) => i === bulletIndex ? value : b) } : item) }));
  };

  const removeBullet = (section: 'experience' | 'projects' | 'leadership' | 'volunteer', entryId: string, bulletIndex: number) => {
    setData(prev => ({ ...prev, [section]: (prev[section] as any[]).map(item => item.id === entryId ? { ...item, bullets: item.bullets.filter((_: any, i: number) => i !== bulletIndex) } : item) }));
  };

  const addSkillCategory = () => {
    const newId = Math.random().toString(36).substr(2, 9);
    setData(prev => ({ ...prev, skills: [...prev.skills, { id: newId, label: '', skills: '' }] }));
  };

  const removeSkillCategory = (id: string) => {
    setData(prev => ({ ...prev, skills: prev.skills.filter(cat => cat.id !== id) }));
  };

  const updateSkillCategory = (id: string, field: 'label' | 'skills', value: string) => {
    setData(prev => ({ ...prev, skills: prev.skills.map(cat => cat.id === id ? { ...cat, [field]: value } : cat) }));
  };

  const isPreviewOnly = activeTab === 'preview';

  return (
    <div className="h-screen flex flex-col md:flex-row overflow-hidden bg-slate-50">
      <aside className={`w-full md:w-1/2 lg:w-5/12 xl:w-4/12 flex flex-col h-screen border-r border-slate-200 bg-white shadow-xl z-20 transition-all duration-300 no-print 
        ${isPreviewOnly ? 'md:-translate-x-full md:w-0 overflow-hidden opacity-0' : 'translate-x-0 opacity-100'} 
        ${activeTab === 'preview' ? 'hidden md:flex' : 'flex'}`}>
        
        <header className="p-4 border-b border-slate-200 bg-white flex items-center justify-between shrink-0 z-30">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-blue-600 rounded-lg"><FileText className="w-5 h-5 text-white" /></div>
            <h1 className="font-bold text-slate-800 tracking-tight">Form2<span className="text-blue-600">Resume</span></h1>
          </div>
          <div className="flex items-center gap-3">
            {hasAnyErrors && sidebarTab === 'content' && (
              <div className="flex items-center gap-1 text-red-500" title="Review incomplete fields">
                <AlertCircle className="w-4 h-4" />
                <span className="text-[10px] font-bold uppercase hidden lg:block">Review Required</span>
              </div>
            )}
            <div className="flex gap-1">
              <button onClick={() => exportToHtml(data)} className="p-2 hover:bg-slate-200 rounded-md transition-colors text-slate-600" title="Export HTML"><Download className="w-4 h-4" /></button>
              <button onClick={() => printToPdf()} className="px-3 py-1.5 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 transition-all shadow-sm">PDF</button>
            </div>
          </div>
        </header>

        <div className="flex bg-slate-50 border-b border-slate-200 shrink-0 p-1">
          <button onClick={() => setSidebarTab('content')} className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-bold rounded-md transition-all ${sidebarTab === 'content' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}><PenLine className="w-3.5 h-3.5" />Content</button>
          <button onClick={() => setSidebarTab('layout')} className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-bold rounded-md transition-all ${sidebarTab === 'layout' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}><Layout className="w-3.5 h-3.5" />Layout</button>
          <button onClick={() => setSidebarTab('styles')} className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-bold rounded-md transition-all ${sidebarTab === 'styles' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}><Palette className="w-3.5 h-3.5" />Styles</button>
        </div>

        {sidebarTab === 'layout' && (
          <div className="flex-1 overflow-y-auto p-6 bg-slate-50/30">
            <div className="flex items-center gap-2 mb-6"><Layout className="w-4 h-4 text-blue-600" /><h2 className="text-sm font-bold text-slate-700 uppercase tracking-widest">Section Arrangement</h2></div>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-4 bg-white border border-slate-200 rounded-xl opacity-50 cursor-not-allowed">
                <div className="flex items-center gap-3"><div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center"><User className="w-4 h-4 text-slate-400" /></div><span className="text-sm font-bold text-slate-600">HEADER</span></div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter bg-slate-100 px-2 py-1 rounded">Fixed Top</span>
              </div>
              {data.sectionOrder.map((section, idx) => (
                <div key={section} className="flex items-center justify-between p-4 bg-white border border-slate-200 rounded-xl shadow-sm hover:border-blue-200 transition-all group">
                  <div className="flex items-center gap-3">
                    <button onClick={() => toggleSection(section)} className={`transition-colors p-1 rounded-md hover:bg-slate-50 ${data.enabledSections[section] ? 'text-blue-600' : 'text-slate-300'}`}>{data.enabledSections[section] ? <ToggleRight className="w-6 h-6" /> : <ToggleLeft className="w-6 h-6" />}</button>
                    <span className={`text-sm font-bold uppercase tracking-tight ${data.enabledSections[section] ? 'text-slate-800' : 'text-slate-400 line-through'}`}>{section}</span>
                  </div>
                  <div className="flex gap-1">
                    <button disabled={idx === 0} onClick={() => moveSection(idx, 'up')} className="p-2 hover:bg-blue-50 hover:text-blue-600 rounded-lg text-slate-400 disabled:opacity-20 transition-all"><ChevronUp className="w-4 h-4" /></button>
                    <button disabled={idx === data.sectionOrder.length - 1} onClick={() => moveSection(idx, 'down')} className="p-2 hover:bg-blue-50 hover:text-blue-600 rounded-lg text-slate-400 disabled:opacity-20 transition-all"><ChevronDown className="w-4 h-4" /></button>
                  </div>
                </div>
              ))}
              <div className="flex items-center justify-between p-4 bg-white border border-slate-200 rounded-xl opacity-50 cursor-not-allowed">
                <div className="flex items-center gap-3"><div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center"><Wrench className="w-4 h-4 text-slate-400" /></div><span className="text-sm font-bold text-slate-600">SKILLS</span></div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter bg-slate-100 px-2 py-1 rounded">Fixed Bottom</span>
              </div>
            </div>
          </div>
        )}

        {sidebarTab === 'styles' && (
          <div className="flex-1 overflow-y-auto p-6 bg-slate-50/30 space-y-8">
            <div>
              <div className="flex items-center gap-2 mb-4"><Palette className="w-4 h-4 text-blue-600" /><h2 className="text-sm font-bold text-slate-700 uppercase tracking-widest">Global Styles</h2></div>
              <p className="text-[11px] text-slate-500 mb-6 bg-blue-50/50 p-3 rounded-lg border border-blue-100/50">"These style options are optimized for Applicant Tracking Systems (ATS)."</p>
              
              <div className="space-y-6">
                <StyleOption label="Font Family" icon={<Type className="w-3.5 h-3.5" />}>
                  <select value={data.style.fontFamily} onChange={e => updateStyle('fontFamily', e.target.value)} className="w-full px-3 py-2 bg-white border border-slate-200 rounded-md text-sm text-slate-900 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all">
                    <option value="Arial">Arial (Sans-Serif)</option>
                    <option value="Times New Roman">Times New Roman (Serif)</option>
                    <option value="Calibri">Calibri (Sans-Serif)</option>
                    <option value="Helvetica">Helvetica (Sans-Serif)</option>
                  </select>
                </StyleOption>

                <StyleOption label="Base Font Size" icon={<span className="text-[10px] font-bold">12</span>}>
                  <div className="flex items-center gap-4">
                    <input type="range" min="10" max="12" step="0.5" value={data.style.baseFontSize} onChange={e => updateStyle('baseFontSize', parseFloat(e.target.value))} className="flex-1 h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600" />
                    <span className="text-xs font-bold text-slate-600 w-8">{data.style.baseFontSize}pt</span>
                  </div>
                </StyleOption>

                <StyleOption label="Line Spacing" icon={<AlignLeft className="w-3.5 h-3.5" />}>
                  <div className="grid grid-cols-3 gap-2">
                    {[1.0, 1.15, 1.2].map(v => (
                      <button key={v} onClick={() => updateStyle('lineSpacing', v)} className={`py-1.5 text-xs font-bold rounded border transition-all ${data.style.lineSpacing === v ? 'bg-blue-600 border-blue-600 text-white shadow-sm' : 'bg-white border-slate-200 text-slate-600 hover:border-blue-300'}`}>{v}</button>
                    ))}
                  </div>
                </StyleOption>

                <StyleOption label="Page Margins" icon={<Square className="w-3.5 h-3.5" />}>
                  <div className="grid grid-cols-3 gap-2">
                    {[0.5, 0.75, 1.0].map(v => (
                      <button key={v} onClick={() => updateStyle('marginSize', v)} className={`py-1.5 text-xs font-bold rounded border transition-all ${data.style.marginSize === v ? 'bg-blue-600 border-blue-600 text-white shadow-sm' : 'bg-white border-slate-200 text-slate-600 hover:border-blue-300'}`}>{v}"</button>
                    ))}
                  </div>
                </StyleOption>

                <StyleOption label="Section Title Emphasis" icon={<Settings2 className="w-3.5 h-3.5" />}>
                  <div className="grid grid-cols-2 gap-2">
                    <button onClick={() => updateStyle('headerStyle', 'Bold')} className={`py-2 text-[10px] font-bold rounded border transition-all ${data.style.headerStyle === 'Bold' ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-slate-200 text-slate-600'}`}>BOLD</button>
                    <button onClick={() => updateStyle('headerStyle', 'BoldAllCaps')} className={`py-2 text-[10px] font-bold rounded border transition-all ${data.style.headerStyle === 'BoldAllCaps' ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-slate-200 text-slate-600'}`}>BOLD + CAPS</button>
                  </div>
                </StyleOption>

                <StyleOption label="Bullet Style" icon={<span className="text-[12px] font-bold">•</span>}>
                  <div className="grid grid-cols-2 gap-2">
                    <button onClick={() => updateStyle('bulletStyle', '•')} className={`py-2 text-sm font-bold rounded border transition-all ${data.style.bulletStyle === '•' ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-slate-200 text-slate-600'}`}>• Bullet</button>
                    <button onClick={() => updateStyle('bulletStyle', '-')} className={`py-2 text-sm font-bold rounded border transition-all ${data.style.bulletStyle === '-' ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-slate-200 text-slate-600'}`}>- Hyphen</button>
                  </div>
                </StyleOption>

                <StyleOption label="Text Color" icon={<Palette className="w-3.5 h-3.5" />}>
                  <div className="grid grid-cols-2 gap-2">
                    <button onClick={() => updateStyle('textColor', 'Black')} className={`flex items-center justify-center gap-2 py-2 text-[10px] font-bold rounded border transition-all ${data.style.textColor === 'Black' ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-slate-200 text-slate-600'}`}>
                      <div className="w-3 h-3 rounded-full bg-black border border-white/20"></div> BLACK
                    </button>
                    <button onClick={() => updateStyle('textColor', 'DarkGray')} className={`flex items-center justify-center gap-2 py-2 text-[10px] font-bold rounded border transition-all ${data.style.textColor === 'DarkGray' ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-slate-200 text-slate-600'}`}>
                      <div className="w-3 h-3 rounded-full bg-[#333] border border-white/20"></div> DARK GRAY
                    </button>
                  </div>
                </StyleOption>
              </div>
            </div>
          </div>
        )}

        {sidebarTab === 'content' && (
          <div className="flex-1 overflow-y-auto p-6 space-y-10 scroll-smooth bg-white">
            <section className="space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-2"><User className="w-5 h-5 text-blue-600" /><h2 className="font-bold text-slate-800">Contact Information</h2></div>
              <div className="grid grid-cols-1 gap-4">
                <InputField required label="Full Name" value={data.header.fullName} onChange={v => updateHeader('fullName', v)} error={errors.header.fullName} />
                <InputField required label="City, State, ZIP" value={data.header.location} onChange={v => updateHeader('location', v)} error={errors.header.location} />
                <div className="grid grid-cols-2 gap-4">
                  <InputField required label="Phone" type="tel" value={data.header.phone} onChange={v => updateHeader('phone', v)} error={errors.header.phone} />
                  <InputField required label="Email" type="email" value={data.header.email} onChange={v => updateHeader('email', v)} error={errors.header.email} />
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between"><label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Additional Links</label><button onClick={addHeaderLink} className="text-[10px] font-bold text-blue-600 hover:text-blue-700 uppercase flex items-center gap-1"><Plus className="w-3 h-3" /> Add Link</button></div>
                  {data.header.links.map((link, idx) => (
                    <div key={link.id} className="flex gap-2 items-start group">
                      <div className="flex-1 grid grid-cols-2 gap-2">
                        <InputField label="Label" value={link.label} onChange={v => updateHeaderLink(link.id, 'label', v)} placeholder="LinkedIn..." />
                        <InputField label="URL / Handle" value={link.url} onChange={v => updateHeaderLink(link.id, 'url', v)} placeholder="username" error={errors.header.links[idx]?.url} />
                      </div>
                      <button onClick={() => removeHeaderLink(link.id)} className="p-2 mt-4 text-slate-300 hover:text-red-500 transition-colors"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  ))}
                </div>
              </div>
            </section>
            
            {data.enabledSections.education && (
              <FormSection icon={<GraduationCap className="w-5 h-5 text-blue-600" />} title="Education" onAdd={() => addEntry('education')}>
                {data.education.map((edu, idx) => (
                  <EntryWrapper key={edu.id} onRemove={() => removeEntry('education', edu.id)}>
                    <InputField required label="University" value={edu.university} onChange={v => updateEntry('education', edu.id, 'university', v)} error={errors.education[idx]?.university} />
                    <InputField label="College / School" value={edu.college} onChange={v => updateEntry('education', edu.id, 'college', v)} />
                    <div className="grid grid-cols-2 gap-3">
                      <InputField required label="Degree" value={edu.degree} onChange={v => updateEntry('education', edu.id, 'degree', v)} error={errors.education[idx]?.degree} />
                      <InputField label="Major" value={edu.major} onChange={v => updateEntry('education', edu.id, 'major', v)} />
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <InputField label="Minor" value={edu.minor || ''} onChange={v => updateEntry('education', edu.id, 'minor', v)} />
                      <InputField required label="Grad Date" type="date" value={edu.graduationDate} onChange={v => updateEntry('education', edu.id, 'graduationDate', v)} error={errors.education[idx]?.graduationDate} />
                      <InputField label="GPA" value={edu.gpa} onChange={v => updateEntry('education', edu.id, 'gpa', v)} />
                    </div>
                    <InputField label="Relevant Coursework" value={edu.coursework} onChange={v => updateEntry('education', edu.id, 'coursework', v)} placeholder="e.g., Data Structures, AI" />
                  </EntryWrapper>
                ))}
              </FormSection>
            )}

            {data.enabledSections.experience && (
              <FormSection icon={<Briefcase className="w-5 h-5 text-blue-600" />} title="Experience" onAdd={() => addEntry('experience')}>
                {data.experience.map((exp, idx) => (
                  <EntryWrapper key={exp.id} onRemove={() => removeEntry('experience', exp.id)}>
                    <InputField required label="Job Title" value={exp.jobTitle} onChange={v => updateEntry('experience', exp.id, 'jobTitle', v)} error={errors.experience[idx]?.jobTitle} />
                    <InputField required label="Organization" value={exp.organization} onChange={v => updateEntry('experience', exp.id, 'organization', v)} error={errors.experience[idx]?.organization} />
                    <div className="grid grid-cols-2 gap-3">
                      <InputField required label="Start Date" type="date" value={exp.startDate} onChange={v => updateEntry('experience', exp.id, 'startDate', v)} error={errors.experience[idx]?.startDate} />
                      <div className="flex flex-col">
                        <div className="flex justify-between items-center mb-1">
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">End Date</label>
                          <button onClick={() => updateEntry('experience', exp.id, 'endDate', 'Present')} className="text-[9px] font-bold text-blue-600 uppercase hover:underline">Set Present</button>
                        </div>
                        <input type={exp.endDate === 'Present' ? 'text' : 'date'} value={exp.endDate} onChange={e => updateEntry('experience', exp.id, 'endDate', e.target.value)} className="w-full px-3 py-2 bg-white border border-slate-200 rounded-md text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all" />
                      </div>
                    </div>
                    <InputField label="Location" value={exp.location} onChange={v => updateEntry('experience', exp.id, 'location', v)} />
                    <BulletPoints bullets={exp.bullets} onAdd={() => addBullet('experience', exp.id)} onChange={(idx, v) => updateBullet('experience', exp.id, idx, v)} onRemove={(idx) => removeBullet('experience', exp.id, idx)} />
                  </EntryWrapper>
                ))}
              </FormSection>
            )}

            {data.enabledSections.projects && (
              <FormSection icon={<FolderKanban className="w-5 h-5 text-blue-600" />} title="Projects" onAdd={() => addEntry('projects')}>
                {data.projects.map((proj, idx) => (
                  <EntryWrapper key={proj.id} onRemove={() => removeEntry('projects', proj.id)}>
                    <InputField required label="Title" value={proj.title} onChange={v => updateEntry('projects', proj.id, 'title', v)} error={errors.projects[idx]?.title} />
                    <InputField label="Organization / Course" value={proj.organization} onChange={v => updateEntry('projects', proj.id, 'organization', v)} />
                    <div className="grid grid-cols-2 gap-3">
                      <InputField required label="Start Date" type="date" value={proj.startDate} onChange={v => updateEntry('projects', proj.id, 'startDate', v)} error={errors.projects[idx]?.startDate} />
                      <InputField label="End Date" type="date" value={proj.endDate} onChange={v => updateEntry('projects', proj.id, 'endDate', v)} />
                    </div>
                    <BulletPoints bullets={proj.bullets} onAdd={() => addBullet('projects', proj.id)} onChange={(idx, v) => updateBullet('projects', proj.id, idx, v)} onRemove={(idx) => removeBullet('projects', proj.id, idx)} />
                  </EntryWrapper>
                ))}
              </FormSection>
            )}

            {data.enabledSections.certifications && (
              <FormSection icon={<ShieldCheck className="w-5 h-5 text-blue-600" />} title="Certifications" onAdd={() => addEntry('certifications')}>
                {data.certifications.map((cert, idx) => (
                  <EntryWrapper key={cert.id} onRemove={() => removeEntry('certifications', cert.id)}>
                    <InputField required label="Certification Name" value={cert.name} onChange={v => updateEntry('certifications', cert.id, 'name', v)} error={errors.certifications[idx]?.name} />
                    <InputField required label="Issuing Organization" value={cert.organization} onChange={v => updateEntry('certifications', cert.id, 'organization', v)} error={errors.certifications[idx]?.organization} />
                    <div className="grid grid-cols-2 gap-3">
                      <InputField required label="Date Earned" type="date" value={cert.date} onChange={v => updateEntry('certifications', cert.id, 'date', v)} error={errors.certifications[idx]?.date} />
                      <InputField label="Expiration Date" type="date" value={cert.expirationDate || ''} onChange={v => updateEntry('certifications', cert.id, 'expirationDate', v)} />
                    </div>
                  </EntryWrapper>
                ))}
              </FormSection>
            )}

            {data.enabledSections.leadership && (
              <FormSection icon={<Users className="w-5 h-5 text-blue-600" />} title="Leadership & Activities" onAdd={() => addEntry('leadership')}>
                {data.leadership.map((lead, idx) => (
                  <EntryWrapper key={lead.id} onRemove={() => removeEntry('leadership', lead.id)}>
                    <InputField required label="Role / Title" value={lead.role} onChange={v => updateEntry('leadership', lead.id, 'role', v)} error={errors.leadership[idx]?.role} />
                    <InputField required label="Organization / Club" value={lead.organization} onChange={v => updateEntry('leadership', lead.id, 'organization', v)} error={errors.leadership[idx]?.organization} />
                    <InputField label="Location" value={lead.location} onChange={v => updateEntry('leadership', lead.id, 'location', v)} />
                    <div className="grid grid-cols-2 gap-3">
                      <InputField required label="Start Date" type="date" value={lead.startDate} onChange={v => updateEntry('leadership', lead.id, 'startDate', v)} error={errors.leadership[idx]?.startDate} />
                      <div className="flex flex-col">
                        <div className="flex justify-between items-center mb-1">
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">End Date</label>
                          <button onClick={() => updateEntry('leadership', lead.id, 'endDate', 'Present')} className="text-[9px] font-bold text-blue-600 uppercase hover:underline">Set Present</button>
                        </div>
                        <input type={lead.endDate === 'Present' ? 'text' : 'date'} value={lead.endDate} onChange={e => updateEntry('leadership', lead.id, 'endDate', e.target.value)} className="w-full px-3 py-2 bg-white border border-slate-200 rounded-md text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all" />
                      </div>
                    </div>
                    <BulletPoints bullets={lead.bullets} onAdd={() => addBullet('leadership', lead.id)} onChange={(idx, v) => updateBullet('leadership', lead.id, idx, v)} onRemove={(idx) => removeBullet('leadership', lead.id, idx)} />
                  </EntryWrapper>
                ))}
              </FormSection>
            )}

            {data.enabledSections.honors && (
              <FormSection icon={<Award className="w-5 h-5 text-blue-600" />} title="Honors & Awards" onAdd={() => addEntry('honors')}>
                {data.honors.map((honor, idx) => (
                  <EntryWrapper key={honor.id} onRemove={() => removeEntry('honors', honor.id)}>
                    <InputField required label="Award Name" value={honor.name} onChange={v => updateEntry('honors', honor.id, 'name', v)} error={errors.honors[idx]?.name} />
                    <InputField required label="Issuing Organization" value={honor.organization} onChange={v => updateEntry('honors', honor.id, 'organization', v)} error={errors.honors[idx]?.organization} />
                    <InputField required label="Year Received" value={honor.year} onChange={v => updateEntry('honors', honor.id, 'year', v)} error={errors.honors[idx]?.year} />
                    <InputField label="Description" value={honor.description || ''} onChange={v => updateEntry('honors', honor.id, 'description', v)} />
                  </EntryWrapper>
                ))}
              </FormSection>
            )}

            {data.enabledSections.publications && (
              <FormSection icon={<BookOpen className="w-5 h-5 text-blue-600" />} title="Publications" onAdd={() => addEntry('publications')}>
                {data.publications.map((pub, idx) => (
                  <EntryWrapper key={pub.id} onRemove={() => removeEntry('publications', pub.id)}>
                    <InputField required label="Publication Title" value={pub.title} onChange={v => updateEntry('publications', pub.id, 'title', v)} error={errors.publications[idx]?.title} />
                    <InputField required label="Authors" value={pub.authors} onChange={v => updateEntry('publications', pub.id, 'authors', v)} error={errors.publications[idx]?.authors} />
                    <InputField label="Journal / Conference" value={pub.journal} onChange={v => updateEntry('publications', pub.id, 'journal', v)} />
                    <div className="grid grid-cols-2 gap-3">
                      <InputField required label="Year" value={pub.year} onChange={v => updateEntry('publications', pub.id, 'year', v)} error={errors.publications[idx]?.year} />
                      <InputField label="DOI / URL" value={pub.doi || ''} onChange={v => updateEntry('publications', pub.id, 'doi', v)} />
                    </div>
                  </EntryWrapper>
                ))}
              </FormSection>
            )}

            {data.enabledSections.volunteer && (
              <FormSection icon={<HeartHandshake className="w-5 h-5 text-blue-600" />} title="Volunteer Experience" onAdd={() => addEntry('volunteer')}>
                {data.volunteer.map((vol, idx) => (
                  <EntryWrapper key={vol.id} onRemove={() => removeEntry('volunteer', vol.id)}>
                    <InputField required label="Role" value={vol.role} onChange={v => updateEntry('volunteer', vol.id, 'role', v)} error={errors.volunteer[idx]?.role} />
                    <InputField required label="Organization" value={vol.organization} onChange={v => updateEntry('volunteer', vol.id, 'organization', v)} error={errors.volunteer[idx]?.organization} />
                    <InputField label="Location" value={vol.location} onChange={v => updateEntry('volunteer', vol.id, 'location', v)} />
                    <div className="grid grid-cols-2 gap-3">
                      <InputField required label="Start Date" type="date" value={vol.startDate} onChange={v => updateEntry('volunteer', vol.id, 'startDate', v)} error={errors.volunteer[idx]?.startDate} />
                      <div className="flex flex-col">
                        <div className="flex justify-between items-center mb-1">
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">End Date</label>
                          <button onClick={() => updateEntry('volunteer', vol.id, 'endDate', 'Present')} className="text-[9px] font-bold text-blue-600 uppercase hover:underline">Set Present</button>
                        </div>
                        <input type={vol.endDate === 'Present' ? 'text' : 'date'} value={vol.endDate} onChange={e => updateEntry('volunteer', vol.id, 'endDate', e.target.value)} className="w-full px-3 py-2 bg-white border border-slate-200 rounded-md text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all" />
                      </div>
                    </div>
                    <BulletPoints bullets={vol.bullets} onAdd={() => addBullet('volunteer', vol.id)} onChange={(idx, v) => updateBullet('volunteer', vol.id, idx, v)} onRemove={(idx) => removeBullet('volunteer', vol.id, idx)} />
                  </EntryWrapper>
                ))}
              </FormSection>
            )}

            {data.enabledSections.skills && (
              <FormSection icon={<Wrench className="w-5 h-5 text-blue-600" />} title="Skills" onAdd={addSkillCategory}>
                <div className="space-y-4">
                  {data.skills.map((cat, idx) => (
                    <EntryWrapper key={cat.id} onRemove={() => removeSkillCategory(cat.id)}>
                      <InputField required label="Category" value={cat.label} onChange={v => updateSkillCategory(cat.id, 'label', v)} error={errors.skills[idx]?.label} />
                      <InputField required label="Skills" value={cat.skills} onChange={v => updateSkillCategory(cat.id, 'skills', v)} error={errors.skills[idx]?.skills} />
                    </EntryWrapper>
                  ))}
                </div>
              </FormSection>
            )}
          </div>
        )}
      </aside>

      <main className={`flex-1 overflow-hidden bg-slate-100 flex flex-col relative no-print ${activeTab === 'edit' ? 'hidden md:flex' : 'flex'} ${isPreviewOnly ? 'md:w-full' : ''}`}>
        <header className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-white/90 backdrop-blur border border-slate-200 p-1.5 rounded-full shadow-lg z-30 transition-all hover:bg-white">
          <div className="flex items-center border-r border-slate-200 pr-1 mr-1">
            <button onClick={() => setZoom(z => Math.max(0.5, z - 0.1))} className="p-1.5 hover:bg-slate-100 rounded-full text-slate-600 transition-colors"><ZoomOut className="w-4 h-4" /></button>
            <span className="text-[10px] font-bold text-slate-500 w-10 text-center select-none">{Math.round(zoom * 100)}%</span>
            <button onClick={() => setZoom(z => Math.min(1.5, z + 0.1))} className="p-1.5 hover:bg-slate-100 rounded-full text-slate-600 transition-colors"><ZoomIn className="w-4 h-4" /></button>
            <button onClick={() => setZoom(1)} className="p-1.5 hover:bg-slate-100 rounded-full text-slate-600 transition-colors"><RotateCcw className="w-3.5 h-3.5" /></button>
          </div>
          <div className="hidden md:flex items-center">
            <button onClick={() => setActiveTab(activeTab === 'preview' ? 'split' : 'preview')} className={`p-1.5 rounded-full transition-all ${isPreviewOnly ? 'bg-blue-600 text-white' : 'hover:bg-slate-100 text-slate-600'}`}>{isPreviewOnly ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}</button>
          </div>
        </header>
        <div className="flex-1 overflow-auto p-4 md:p-12 flex justify-center items-start pt-20">
          <div className="w-full max-w-[816px] bg-white shadow-2xl origin-top transition-all duration-300" style={{ transform: `scale(${zoom})`, marginBottom: `${(zoom - 1) * 100}%` }}><ResumePreview data={data} /></div>
        </div>
      </main>

      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 md:hidden flex gap-1 bg-slate-900/95 backdrop-blur-md text-white px-2 py-2 rounded-full shadow-2xl z-50 border border-white/10 no-print">
        <button onClick={() => setActiveTab('edit')} className={`flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-bold transition-all ${activeTab === 'edit' ? 'bg-white text-slate-900 shadow-lg' : 'text-white hover:bg-white/10'}`}><Layout className="w-4 h-4" />Edit</button>
        <button onClick={() => setActiveTab('preview')} className={`flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-bold transition-all ${activeTab === 'preview' ? 'bg-white text-slate-900 shadow-lg' : 'text-white hover:bg-white/10'}`}><Eye className="w-4 h-4" />Preview</button>
      </div>
    </div>
  );
};

// Internal Components
const StyleOption: React.FC<{ label: string; icon: React.ReactNode; children: React.ReactNode }> = ({ label, icon, children }) => (
  <div className="space-y-2">
    <div className="flex items-center gap-2 text-slate-500"><div className="w-5 h-5 flex items-center justify-center bg-slate-100 rounded text-slate-600">{icon}</div><span className="text-[10px] font-bold uppercase tracking-wider">{label}</span></div>
    {children}
  </div>
);

const FormSection: React.FC<{ icon: React.ReactNode; title: string; onAdd: () => void; children: React.ReactNode }> = ({ icon, title, onAdd, children }) => (
  <section className="space-y-4"><div className="flex items-center justify-between border-b border-slate-100 pb-2"><div className="flex items-center gap-2">{icon}<h2 className="font-bold text-slate-800">{title}</h2></div><button onClick={onAdd} className="p-1 hover:bg-blue-50 text-blue-600 rounded transition-colors"><Plus className="w-5 h-5" /></button></div>{children}</section>
);

const EntryWrapper: React.FC<{ onRemove: () => void; children: React.ReactNode }> = ({ onRemove, children }) => (
  <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-3 relative group"><button onClick={onRemove} className="absolute top-2 right-2 p-1 text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 className="w-4 h-4" /></button>{children}</div>
);

const InputField: React.FC<{ 
  label: string; 
  value: string; 
  onChange: (v: string) => void; 
  placeholder?: string;
  required?: boolean;
  error?: string;
  type?: string;
}> = ({ label, value, onChange, placeholder, required, error, type = "text" }) => (
  <div className="space-y-1 w-full relative">
    <div className="flex justify-between items-center">
      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {error && <span className="text-[9px] font-bold text-red-500 uppercase tracking-tighter">{error}</span>}
    </div>
    <div className="relative group/input">
      <input 
        type={type} 
        value={value} 
        onChange={e => onChange(e.target.value)} 
        placeholder={placeholder} 
        className={`w-full px-3 py-2 bg-white border rounded-md text-sm text-slate-900 focus:outline-none focus:ring-2 transition-all placeholder:text-slate-400 ${
          error 
            ? 'border-red-300 focus:ring-red-500/20 focus:border-red-500' 
            : 'border-slate-200 focus:ring-blue-500/20 focus:border-blue-500'
        } ${type === 'date' ? 'pr-8' : ''}`} 
      />
      {type === 'date' && (
        <CalendarDays className="w-4 h-4 text-slate-300 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none group-hover/input:text-blue-400 transition-colors" />
      )}
    </div>
  </div>
);

const BulletPoints: React.FC<{ bullets: string[]; onAdd: () => void; onChange: (idx: number, val: string) => void; onRemove: (idx: number) => void }> = ({ bullets, onAdd, onChange, onRemove }) => (
  <div className="space-y-2"><div className="flex items-center justify-between"><label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Bullet Points</label><button onClick={onAdd} className="text-[10px] font-bold text-blue-600 hover:text-blue-700 uppercase tracking-tighter flex items-center gap-1"><Plus className="w-3 h-3" /> Add Bullet</button></div>{bullets.map((bullet, idx) => (<div key={idx} className="flex gap-2 group"><textarea rows={1} value={bullet} onChange={e => { onChange(idx, e.target.value); e.target.style.height = 'inherit'; e.target.style.height = `${e.target.scrollHeight}px`; }} onFocus={e => { e.target.style.height = 'inherit'; e.target.style.height = `${e.target.scrollHeight}px`; }} className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-md text-sm text-slate-900 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/20 placeholder:text-slate-400" /><button onClick={() => onRemove(idx)} className="p-2 text-slate-300 hover:text-red-500 transition-colors"><Trash2 className="w-4 h-4" /></button></div>))}</div>
);

export default App;
