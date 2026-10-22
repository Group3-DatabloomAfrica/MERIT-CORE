import { Link } from "react-router-dom";
import {
  Home,
  Users,
  Building2,
  Megaphone,
  Bell,
  AlertTriangle,
  LogOut,
} from "lucide-react";

function AdminDashboard() {
  return (
    <div className="dashboard">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <h2>MERIT-CORE</h2>
          <span>Platform Admin</span>
        </div>

        <nav className="sidebar-nav">
          <Link to="/admin" className="active">
            <Home size={18} />
            Dashboard
          </Link>

          <Link to="/admin/users">
            <Users size={18} />
            Users
          </Link>

          <Link to="/admin/providers">
            <Building2 size={18} />
            Providers
          </Link>

          <Link to="/admin/opportunities">
            <Megaphone size={18} />
            Opportunities
          </Link>

          <Link to="/admin/channels">
            <Bell size={18} />
            Channels
          </Link>

          <Link to="/admin/reports">
            <AlertTriangle size={18} />
            Reports
          </Link>
        </nav>

        <Link to="/" className="logout">
          <LogOut size={18} />
          Logout
        </Link>
      </aside>

      <main className="dashboard-content">
        <header className="dashboard-header">
          <div>
            <p className="dashboard-label">
              ADMIN DASHBOARD
            </p>

            <h1>
              Welcome back, Admin
            </h1>

            <p>
              Monitor and manage the MERIT-CORE proof-based hiring platform.
            </p>
          </div>

          <div className="dashboard-profile">
            <div className="profile-avatar">
              MC
            </div>

            <div>
              <strong>Platform Admin</strong>
              <span>Administrator</span>
            </div>
          </div>
        </header>

        <section className="dashboard-stats">
          <div className="stat-card">
            <div className="stat-icon">
              <Users size={24} />
            </div>

            <div>
              <h3>2,480</h3>
              <p>Total Users</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">
              <Building2 size={24} />
            </div>

            <div>
              <h3>126</h3>
              <p>Providers</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">
              <Megaphone size={24} />
            </div>

            <div>
              <h3>584</h3>
              <p>Opportunities</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">
              <AlertTriangle size={24} />
            </div>

            <div>
              <h3>8</h3>
              <p>Pending Reviews</p>
            </div>
          </div>
        </section>

        <section className="recent-opportunities">
          <div className="section-heading">
            <div>
              <h2>
                Platform Overview
              </h2>

              <p>
                Review important activity across MERIT-CORE.
              </p>
            </div>
          </div>

          <div className="admin-overview-grid">
            <div className="admin-overview-card">
              <span className="admin-overview-icon">
                <Building2 size={24} />
              </span>

              <div>
                <h3>Provider Verification</h3>

                <p>
                  5 providers are waiting for verification.
                </p>

                <Link to="/admin/providers">
                  Review Providers →
                </Link>
              </div>
            </div>

            <div className="admin-overview-card">
              <span className="admin-overview-icon">
                <Megaphone size={24} />
              </span>

              <div>
                <h3>Opportunity Moderation</h3>

                <p>
                  3 opportunities are waiting for review.
                </p>

                <Link to="/admin/opportunities">
                  Review Opportunities →
                </Link>
              </div>
            </div>

            <div className="admin-overview-card">
              <span className="admin-overview-icon">
                <AlertTriangle size={24} />
              </span>

              <div>
                <h3>Reported Content</h3>

                <p>
                  2 reports require administrator attention.
                </p>

                <Link to="/admin/reports">
                  View Reports →
                </Link>
              </div>
            </div>

            <div className="admin-overview-card">
              <span className="admin-overview-icon">
                <Users size={24} />
              </span>

              <div>
                <h3>User Management</h3>

                <p>
                  Manage student and provider accounts.
                </p>

                <Link to="/admin/users">
                  Manage Users →
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="deadline-section">
          <div className="section-heading">
            <div>
              <h2>
                Recent Activity
              </h2>

              <p>
                Latest activity on the platform.
              </p>
            </div>
          </div>

          <div className="deadline-list">
            <div className="deadline-item">
              <div className="deadline-date">
                <strong>5</strong>
                <span>NEW</span>
              </div>

              <div>
                <h3>
                  New providers awaiting verification
                </h3>

                <p>
                  5 organizations have submitted verification requests.
                </p>
              </div>

              <Link
                to="/admin/providers"
                className="view-button"
              >
                Review
              </Link>
            </div>

            <div className="deadline-item">
              <div className="deadline-date">
                <strong>3</strong>
                <span>POSTS</span>
              </div>

              <div>
                <h3>
                  Opportunities awaiting moderation
                </h3>

                <p>
                  Review newly submitted opportunities before publication.
                </p>
              </div>

              <Link
                to="/admin/opportunities"
                className="view-button"
              >
                Review
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default AdminDashboard;
