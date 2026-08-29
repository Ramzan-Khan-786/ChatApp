import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { useSession } from './context/SessionContext';
import { Loader } from './components/ui/Loader';
import AuthPage from './pages/AuthPage';
import ChatsPage from './pages/ChatsPage';
import SearchPage from './pages/SearchPage';
import ProfilePage from './pages/ProfilePage';
import PublicProfilePage from './pages/PublicProfilePage';
import WorkspaceLayout from './components/layout/WorkspaceLayout';

function App() {
  const { status, isAuthenticated } = useSession();

  return (
    <Routes>
      <Route
        path="/"
        element={<AuthRedirect status={status} isAuthenticated={isAuthenticated} />}
      />
      <Route
        path="/auth"
        element={
          <GuestRoute status={status} isAuthenticated={isAuthenticated}>
            <AuthPage />
          </GuestRoute>
        }
      />
      <Route element={<ProtectedRoute />}>
        <Route path="/app" element={<WorkspaceLayout />}>
          <Route index element={<ChatsPage />} />
          <Route path="search" element={<SearchPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="users/:username" element={<PublicProfilePage />} />
        </Route>
      </Route>
      <Route
        path="*"
        element={<AuthRedirect status={status} isAuthenticated={isAuthenticated} />}
      />
    </Routes>
  );
}

function AuthRedirect({ status, isAuthenticated }) {
  if (status === 'loading') {
    return <Loader label="Checking session..." />;
  }

  return <Navigate to={isAuthenticated ? '/app' : '/auth'} replace />;
}

function GuestRoute({ children, status, isAuthenticated }) {
  if (status === 'loading') {
    return <Loader label="Loading auth..." />;
  }

  if (isAuthenticated) {
    return <Navigate to="/app" replace />;
  }

  return children;
}

function ProtectedRoute() {
  const { status, isAuthenticated } = useSession();
  const location = useLocation();

  if (status === 'loading') {
    return <Loader label="Loading workspace..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth" replace state={{ from: location }} />;
  }

  return <Outlet />;
}

export default App;
