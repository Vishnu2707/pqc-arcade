import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Learn, { LearnIndex } from './pages/Learn';
import { ChallengeDetail, ChallengeList } from './pages/Challenges';
import Sandbox from './pages/Sandbox';
import { BlogList, BlogPost } from './pages/Blogs';
import { BadgeVerify, Profile } from './pages/Profile';
import Developer from './pages/Developer';

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="learn" element={<LearnIndex />} />
          <Route path="learn/:lessonId" element={<Learn />} />
          <Route path="learn/:lessonId/:step" element={<Learn />} />
          <Route path="challenges" element={<ChallengeList />} />
          <Route path="challenges/:id" element={<ChallengeDetail />} />
          <Route path="sandbox" element={<Sandbox />} />
          <Route path="blogs" element={<BlogList />} />
          <Route path="blogs/:id" element={<BlogPost />} />
          <Route path="me" element={<Profile />} />
          <Route path="badge/:payload" element={<BadgeVerify />} />
          <Route path="developer" element={<Developer />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
