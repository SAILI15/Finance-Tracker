import { useEffect, useState } from 'react';
import { adminApi } from '../api/endpoints';
import EmptyState from '../components/common/EmptyState';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    adminApi.listUsers().then(({ data }) => setUsers(data.data)).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const toggleRole = async (u) => {
    await adminApi.updateRole(u._id, u.role === 'admin' ? 'user' : 'admin');
    load();
  };

  const toggleStatus = async (u) => {
    await adminApi.updateStatus(u._id, !u.isActive);
    load();
  };

  return (
    <>
      <div className="page-header">
        <h1>Admin - Users</h1>
      </div>
      <div className="data-table">
        {loading ? (
          <p>Loading...</p>
        ) : users.length === 0 ? (
          <EmptyState message="No users found" />
        ) : (
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td><span className={`badge ${u.role === 'admin' ? 'badge-warning' : 'badge-success'}`}>{u.role}</span></td>
                  <td><span className={`badge ${u.isActive ? 'badge-success' : 'badge-danger'}`}>{u.isActive ? 'Active' : 'Deactivated'}</span></td>
                  <td className="data-item-actions">
                    <button className="btn btn-secondary" onClick={() => toggleRole(u)}>
                      Make {u.role === 'admin' ? 'User' : 'Admin'}
                    </button>
                    <button className="btn btn-danger" onClick={() => toggleStatus(u)}>
                      {u.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
