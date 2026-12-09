import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { errorMessage, API_ORIGIN } from '../api/client.js';
import Field from '../components/Field.jsx';
import Notice from '../components/Notice.jsx';
import EmployeeAvatar from '../components/EmployeeAvatar.jsx';

const blank = { first_name: '', last_name: '', email: '', position: '', salary: '', date_of_joining: '', department: '' };
const fields = [
  ['first_name', 'First name', 'text'], ['last_name', 'Last name', 'text'], ['email', 'Email address', 'email'],
  ['position', 'Position', 'text'], ['department', 'Department', 'text'], ['salary', 'Annual salary (CAD)', 'number'],
  ['date_of_joining', 'Date of joining', 'date']
];

export default function EmployeeFormPage() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(blank);
  const [current, setCurrent] = useState(null);
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(editing);
  const preview = useMemo(() => file ? URL.createObjectURL(file) : '', [file]);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
  useEffect(() => {
    if (!editing) return;
    api.get(`/emp/employees/${id}`).then(({ data }) => {
      const employee = data.employee; setCurrent(employee);
      setForm({ first_name: employee.first_name || '', last_name: employee.last_name || '', email: employee.email || '', position: employee.position || '', salary: String(employee.salary ?? ''), date_of_joining: employee.date_of_joining ? new Date(employee.date_of_joining).toISOString().slice(0, 10) : '', department: employee.department || '' });
    }).catch((requestError) => setError(errorMessage(requestError))).finally(() => setLoading(false));
  }, [editing, id]);
  function change(event) { setForm((value) => ({ ...value, [event.target.name]: event.target.value })); }
  function chooseFile(event) {
    const picked = event.target.files?.[0];
    if (!picked) { setFile(null); return; }
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(picked.type)) { setError('Choose a JPEG, PNG, or WebP image.'); event.target.value = ''; return; }
    if (picked.size > 2 * 1024 * 1024) { setError('Image must be 2 MB or smaller.'); event.target.value = ''; return; }
    setError(''); setFile(picked);
  }
  async function submit(event) {
    event.preventDefault(); setError('');
    for (const [name, label] of fields) if (!String(form[name]).trim()) return setError(`${label} is required.`);
    if (!Number.isFinite(Number(form.salary)) || Number(form.salary) < 0.01) return setError('Salary must be at least $0.01.');
    const payload = new FormData();
    Object.entries(form).forEach(([key, value]) => payload.append(key, value));
    if (file) payload.append('profile_picture', file);
    setBusy(true);
    try {
      if (editing) await api.put(`/emp/employees/${id}`, payload);
      else await api.post('/emp/employees', payload);
      navigate('/employees', { replace: true, state: { notice: editing ? 'Employee updated.' : 'Employee added.' } });
    } catch (requestError) { setError(errorMessage(requestError)); }
    finally { setBusy(false); }
  }
  if (loading) return <div className="loading-block"><span className="spinner" />Loading employee…</div>;
  const currentImage = current?.profile_picture ? (current.profile_picture.startsWith('http') ? current.profile_picture : `${API_ORIGIN}${current.profile_picture}`) : '';
  return (
    <>
      <div className="breadcrumbs"><Link to="/employees">Employees</Link><span>/</span><span>{editing ? 'Edit employee' : 'Add employee'}</span></div>
      <div className="page-heading compact-heading"><div><span className="eyebrow">EMPLOYEE RECORD</span><h1>{editing ? 'Edit employee' : 'Add an employee'}</h1><p>{editing ? 'Update the details and save your changes.' : 'Add someone new to your team directory.'}</p></div></div>
      <section className="panel form-panel"><Notice>{error}</Notice><form onSubmit={submit} noValidate><div className="form-grid">{fields.map(([name, label, type]) => <Field key={name} label={label} name={name} type={type} step={type === 'number' ? '0.01' : undefined} min={type === 'number' ? '0.01' : undefined} value={form[name]} onChange={change} required />)}</div><div className="upload-area"><div className="upload-preview">{preview ? <img className="employee-avatar employee-avatar-large" src={preview} alt="Selected profile preview" /> : currentImage ? <img className="employee-avatar employee-avatar-large" src={currentImage} alt="Current employee profile" /> : <EmployeeAvatar employee={current || { first_name: form.first_name, last_name: form.last_name }} large />}</div><div className="upload-copy"><label className="upload-label" htmlFor="profile_picture">Profile picture <span className="optional">Optional</span></label><p>JPEG, PNG, or WebP · up to 2 MB</p><input id="profile_picture" name="profile_picture" type="file" accept="image/jpeg,image/png,image/webp" onChange={chooseFile} /><span className="field-hint">Image preview appears before you save.</span></div></div><div className="form-actions"><Link className="button button-quiet" to="/employees">Cancel</Link><button className="button button-primary" type="submit" disabled={busy}>{busy ? 'Saving…' : editing ? 'Save changes' : 'Add employee'}</button></div></form></section>
    </>
  );
}
