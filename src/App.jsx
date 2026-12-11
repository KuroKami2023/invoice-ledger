import { Routes, Route, Navigate } from 'react-router-dom';
import Landing from './Landing.jsx';
import Tool from './Tool.jsx';
import { DocIndex, DocPage } from './DocPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/app" element={<Tool />} />
      <Route path="/docs" element={<DocIndex />} />
      <Route path="/docs/technical" element={<DocPage kind="technical" />} />
      <Route path="/docs/user-guide" element={<DocPage kind="user-guide" />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
