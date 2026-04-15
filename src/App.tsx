import React, { Suspense, lazy } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import BottomNav from './components/BottomNav';
import { ToastProvider } from './components/Toast';

const Home = lazy(() => import('./routes/Home'));
const MandatoryLesson = lazy(() => import('./routes/MandatoryLesson'));
const Phrases = lazy(() => import('./routes/Phrases'));
const Contexts = lazy(() => import('./routes/Contexts'));
const ContextRunner = lazy(() => import('./routes/ContextRunner'));
const Conversation = lazy(() => import('./routes/Conversation'));
const Progress = lazy(() => import('./routes/Progress'));
const Settings = lazy(() => import('./routes/Settings'));

function LoadingFallback() {
  return (
    <div className="loading-screen">
      <div className="loading-spinner" />
    </div>
  );
}

export default function App() {
  return (
    <HashRouter>
      <ToastProvider>
        <div className="app-container">
          <main className="main-content">
            <Suspense fallback={<LoadingFallback />}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/lesson" element={<MandatoryLesson />} />
                <Route path="/phrases" element={<Phrases />} />
                <Route path="/contexts" element={<Contexts />} />
                <Route path="/contexts/:contextId" element={<ContextRunner />} />
                <Route path="/conversation" element={<Conversation />} />
                <Route path="/progress" element={<Progress />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </main>
          <BottomNav />
        </div>
      </ToastProvider>
    </HashRouter>
  );
}
