import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import api, { errorMessage } from '../api/client.js';
import EmployeeAvatar from '../components/EmployeeAvatar.jsx';
import Notice from '../components/Notice.jsx';

function money(value) { return new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 }).format(Number(value) || 0); }
function date(value) { return value ? new Intl.DateTimeFormat('en-CA', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(value)) : '—'; }

export default function EmployeesPage() {
  const location = useLocation();
  const [employees, setEmployees] = useState([]);
  const [department, setDepartment] = useState('');
  const [position, setPosition] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(location.state?.notice || '');
  const load = useCallback(async (filters = {}) => {
    setLoading(true); setError('');
    try {
      const searching = Boolean(filters.department || filters.position);
      const { data } = searching
        ? await api.get('/emp/employees/search', { params: filters })
        : await api.get('/emp/employees');
      setEmployees(data.employees || []);
    } catch (requestError) { setError(errorMessage(requestError)); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { const timer = setTimeout(() => load({ department: department.trim(), position: position.trim() }), 250); return () => clearTimeout(timer); }, [department, position, load]);
  async function remove(employee) {
    if (!window.confirm(`Delete ${employee.first_name} ${employee.last_name}? This cannot be undone.`)) return;
    setNotice(''); setError('');
    try { await api.delete('/emp/employees', { params: { eid: employee._id } }); setNotice('Employee deleted.'); await load({ department: department.trim(), position: position.trim() }); }
    catch (requestError) { setError(errorMessage(requestError)); }
  }
  const filtered = Boolean(department.trim() || position.trim());
  return (
    <>
      <div className="page-heading"><div><span className="eyebrow">PEOPLE DIRECTORY</span><h1>Employees</h1><p>Manage the people in your workspace.</p></div><Link className="button button-primary" to="/employees/add"><span aria-hidden="true">＋</span> Add employee</Link></div>
      <section className="panel directory-panel"><div className="directory-top"><div><h2>Your team</h2><p>{loading ? 'Loading your directory…' : `${employees.length} ${employees.length === 1 ? 'employee' : 'employees'}${filtered ? ' found' : ''}`}</p></div><span className="directory-icon">♙</span></div>
        <div className="search-row"><label className="search-field"><span className="sr-only">Search by department</span><span className="search-icon">⌕</span><input value={department} onChange={(event) => setDepartment(event.target.value)} placeholder="Department" /></label><label className="search-field"><span className="sr-only">Search by position</span><span className="search-icon">⌕</span><input value={position} onChange={(event) => setPosition(event.target.value)} placeholder="Position" /></label>{filtered && <button className="button button-quiet" onClick={() => { setDepartment(''); setPosition(''); }}>Clear search</button>}</div>
        <Notice>{error}</Notice><Notice kind="success">{notice}</Notice>
        {loading ? <div className="loading-block"><span className="spinner" />Loading employees…</div> : employees.length === 0 ? <div className="empty-state"><div className="empty-icon">♙</div><h3>{filtered ? 'No matching employees' : 'Your directory is ready'}</h3><p>{filtered ? 'Try another department or position, or clear your search.' : 'Add your first employee to get your team organized.'}</p>{!filtered && <Link className="button button-secondary" to="/employees/add">Add your first employee</Link>}</div> : (
          <div className="table-scroll"><table><thead><tr><th>Employee</th><th>Position</th><th>Department</th><th>Salary</th><th>Joined</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>{employees.map((employee) => <tr key={employee._id}><td><Link className="person-cell" to={`/employees/${employee._id}`}><EmployeeAvatar employee={employee} /><span><strong>{employee.first_name} {employee.last_name}</strong><small>{employee.email}</small></span></Link></td><td>{employee.position}</td><td><span className="tag">{employee.department}</span></td><td>{money(employee.salary)}</td><td>{date(employee.date_of_joining)}</td><td><div className="row-actions"><Link className="action-link" to={`/employees/${employee._id}`}>View</Link><Link className="action-link" to={`/employees/${employee._id}/edit`}>Edit</Link><button className="action-link action-danger" onClick={() => remove(employee)} aria-label={`Delete ${employee.first_name} ${employee.last_name}`}>Delete</button></div></td></tr>)}</tbody></table></div>
        )}
      </section>
      <p className="privacy-note"><span>♢</span> This directory only shows employees connected to your account.</p>
    </>
  );
}
