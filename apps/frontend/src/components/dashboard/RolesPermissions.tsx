import "../../styles/roles-permissions.css"

export function RolesPermissions() {
  const roles = [
    {
      name: "Admin",
      email: "admin@example.com",
      permissions: ["Full Access", "User Management", "Security Controls"],
    },
    {
      name: "Alena",
      email: "alena@example.com",
      permissions: ["View Reports", "Manage Wallets"],
    },
    {
      name: "Laurent",
      email: "laurent@example.com",
      permissions: ["View Reports"],
    },
    {
      name: "Frankie",
      email: "frankie@example.com",
      permissions: ["Limited Access"],
    },
  ]

  return (
    <div className="roles-permissions-page">
      <div className="page-header">
        <h1>Roles and Permissions</h1>
      </div>

      <div className="roles-grid">
        {roles.map((role, idx) => (
          <div key={idx} className="role-card">
            <div className="role-header">
              <div className="role-info">
                <div className="role-name">{role.name}</div>
                <div className="role-email">{role.email}</div>
              </div>
              <button className="role-delete">×</button>
            </div>
            <div className="role-permissions">
              {role.permissions.map((perm, pidx) => (
                <span key={pidx} className="permission-tag">
                  {perm}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
