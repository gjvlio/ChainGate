import "../../styles/user-management.css"

export function UserManagement() {
  const users = [
    { id: 1, name: "Estheera", email: "estheera@example.com", role: "Admin", date: "14-08", actions: "Ed" },
    { id: 2, name: "Alexa", email: "alexa@example.com", role: "ORD", date: "14-08", actions: "Ed" },
    { id: 3, name: "Laurent", email: "laurent@example.com", role: "Admin", date: "14-08", actions: "Ed" },
    { id: 4, name: "Frankie", email: "frankie@example.com", role: "Admin", date: "14-08", actions: "Ed" },
    { id: 5, name: "Hariot", email: "hariot@example.com", role: "ORD", date: "14-08", actions: "Ed" },
    { id: 6, name: "Mark", email: "mark@example.com", role: "ORD", date: "14-08", actions: "Ed" },
  ]

  return (
    <div className="user-management-page">
      <div className="page-header">
        <h1>User Management</h1>
      </div>

      <div className="authors-table-container">
        <h3>Authors Table</h3>
        <table className="users-table">
          <thead>
            <tr>
              <th>USER</th>
              <th>EMAIL</th>
              <th>ROLE</th>
              <th>DATE</th>
              <th>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>
                  <span className="user-avatar">{user.name.charAt(0)}</span> {user.name}
                </td>
                <td>{user.email}</td>
                <td>
                  <span className="role-badge">{user.role}</span>
                </td>
                <td>{user.date}</td>
                <td>
                  <button className="action-btn">Ed</button>
                  <button className="action-btn">D</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
