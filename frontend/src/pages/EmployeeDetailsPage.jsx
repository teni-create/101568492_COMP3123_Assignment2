import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { errorMessage } from '../api/client.js';
import EmployeeAvatar from '../components/EmployeeAvatar.jsx';
import Notice from '../components/Notice.jsx';

const labels = [['email', 'Email'], ['position', 'Position'], ['department', 'Department'], ['salary', 'Annual salary'], ['date_of_joining', 'Date joined'], ['created_at', 'Record created'], ['updated_at', 'Last updated']];
function format(key, value) {
  if (!value) return '—';
  if (key === 'salary') return new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 }).format(Number(value));
  if (key.includes('date') || key.endsWith('_at')) return new Intl.DateTimeFormat('en-CA', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(value));
  return value;
}

export default function EmployeeDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [employee, setEmployee] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  useEffect(() => { api.get(`/emp/employees/${id}`).then(({ data }) => setEmployee(data.employee)).catch((requestError) => setError(errorMessage(requestError))).finally(() => setLoading(false)); }, [id]);
  if (loading) return <div className="loading-block"><span className="spinner" />Loading employee…</div>;
  if (!employee) return <><div className="breadcrumbs"><Link to="/employees">Employees</Link><span>/</span><span>Details</span></div><Notice>{error || 'Employee not found.'}</Notice><Link className="button button-secondary" to="/employees">Back to employees</Link></>;
  async function remove() {
    if (!window.confirm(`Delete ${employee.first_name} ${employee.last_name}? This cannot be undone.`)) return;
    try { await api.delete('/emp/employees', { params: { eid: employee._id } }); navigate('/employees', { replace: true }); }
    catch (requestError) { setError(errorMessage(requestError)); }
  }
  return (
    <>
      <div className="breadcrumbs"><Link to="/employees">Employees</Link><span>/</span><span>{employee.first_name} {employee.last_name}</span></div>
      <Notice>{error}</Notice>
      <section className="panel detail-panel"><div className="detail-hero"><EmployeeAvatar employee={employee} large /><div className="detail-title"><span className="eyebrow">EMPLOYEE PROFILE</span><h1>{employee.first_name} {employee.last_name}</h1><p>{employee.position} <span className="dot">·</span> {employee.department}</p></div><div className="detail-actions"><Link className="button button-secondary" to={`/employees/${id}/edit`}>Edit profile</Link><button className="button button-danger-quiet" onClick={remove}>Delete</button></div></div><div className="detail-grid">{labels.map(([key, label]) => <div className="detail-item" key={key}><span>{label}</span><strong>{format(key, employee[key])}</strong></div>)}</div></section>
    </>
  );
}
