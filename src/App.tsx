import { lazy, Suspense } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ALL_LESSONS, LESSON_BY_ID, lessonPath } from './content/curriculum';
import { useProgress } from './store/progress';
import Layout from './components/Layout';
import LearnHome from './pages/LearnHome';

// each section is its own chunk so the landing page stays light
const Learn = lazy(() => import('./pages/Learn'));
const ChallengeList = lazy(() => import('./pages/Challenges').then((m) => ({ default: m.ChallengeList })));
const ChallengeDetail = lazy(() => import('./pages/Challenges').then((m) => ({ default: m.ChallengeDetail })));
const Sandbox = lazy(() => import('./pages/Sandbox'));
const BlogList = lazy(() => import('./pages/Blogs').then((m) => ({ default: m.BlogList })));
const BlogPost = lazy(() => import('./pages/Blogs').then((m) => ({ default: m.BlogPost })));
const Profile = lazy(() => import('./pages/Profile').then((m) => ({ default: m.Profile })));
const BadgeVerify = lazy(() => import('./pages/Profile').then((m) => ({ default: m.BadgeVerify })));
const Developer = lazy(() => import('./pages/Developer'));

/** The front door: new visitors start at lesson one, returning ones pick up where they stopped. */
function Resume() {
  const { state } = useProgress();
  const hit = state.last && LESSON_BY_ID.get(state.last.lesson);
  if (hit) {
    const step = Math.min(Math.max(0, Math.floor(Number(state.last!.step) || 0)), hit.lesson.steps.length - 1);
    return <Navigate to={lessonPath(hit.lesson.id, step)} replace />;
  }
  return <Navigate to={lessonPath(ALL_LESSONS[0].lesson.id)} replace />;
}

function Loading() {
  return <div className="p-10 text-center text-xs text-ink-soft">…</div>;
}

export default function App() {
  return (
    <HashRouter>
      <Suspense fallback={<Loading />}>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Resume />} />
            <Route path="learn" element={<LearnHome />} />
            <Route path="learn/:lessonId" element={<Learn />} />
            <Route path="learn/:lessonId/:step" element={<Learn />} />
            <Route path="challenges" element={<ChallengeList />} />
            <Route path="challenges/:id" element={<ChallengeDetail />} />
            <Route path="sandbox" element={<Sandbox />} />
            <Route path="sandbox/:tool" element={<Sandbox />} />
            <Route path="blogs" element={<BlogList />} />
            <Route path="blogs/:id" element={<BlogPost />} />
            <Route path="me" element={<Profile />} />
            <Route path="badge/:payload" element={<BadgeVerify />} />
            <Route path="developer" element={<Developer />} />
            <Route path="*" element={<Navigate to="/learn" replace />} />
          </Route>
        </Routes>
      </Suspense>
    </HashRouter>
  );
}
