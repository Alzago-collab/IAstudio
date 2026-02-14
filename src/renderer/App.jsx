import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { NotificationProvider } from './components/ui';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import Agents from './pages/Agents';
import Teams from './pages/Teams';
import Models from './pages/Models';
import Analytics from './pages/Analytics';
import Tutorial from './pages/Tutorial';
import Settings from './pages/Settings';
import SystemInfo from './pages/SystemInfo';
import UIShowcase from './pages/UIShowcase';
import NotFound from './pages/NotFound';

function App() {
  return (
    <NotificationProvider>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/agents" element={<Agents />} />
            <Route path="/teams" element={<Teams />} />
            <Route path="/models" element={<Models />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/tutorial" element={<Tutorial />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/system-info" element={<SystemInfo />} />
            <Route path="/ui-showcase" element={<UIShowcase />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Layout>
      </Router>
    </NotificationProvider>
  );
}

export default App;
