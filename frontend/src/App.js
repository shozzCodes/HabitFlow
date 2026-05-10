import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import TrackerPage   from './pages/TrackerPage';
import AnalyticsPage from './pages/AnalyticsPage';
import Navbar        from './components/Navbar';

function AppRoutes() {
  const { dark } = useTheme();
  return (
    <>
      <ToastContainer
        position="bottom-center"
        autoClose={2000}
        hideProgressBar
        theme={dark ? 'dark' : 'light'}
        toastStyle={{ fontFamily: 'DM Sans, sans-serif', fontSize: 13.5 }}
      />
      <BrowserRouter>
        <div className="app-shell">
          <Navbar />
          <Routes>
            <Route path="/"          element={<TrackerPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="*"          element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </BrowserRouter>
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppRoutes />
    </ThemeProvider>
  );
}
