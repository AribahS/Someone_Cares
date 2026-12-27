import { Routes, Route, Navigate } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import IntroScreen from './screens/IntroScreen';
import PickCompanionScreen from './screens/PickCompanionScreen';
import HomeScreen from './screens/HomeScreen';
import LettersScreen from './screens/LettersScreen';
import ReadLetterScreen from './screens/ReadLetterScreen';
import WriteLetterScreen from './screens/WriteLetterScreen';
import ReplyLetterScreen from './screens/ReplyLetterScreen';
import CalmScreen from './screens/CalmScreen';
import FullScreenCalm from './components/FullScreenCalm';
import PlayScreen from './screens/PlayScreen';
import AboutScreen from './screens/AboutScreen';
import NamesScreen from './screens/NamesScreen';
import OpenLetterScreen from './screens/OpenLetterScreen';
import ListenScreen from './screens/ListenScreen';
import { getNames } from './utils/personNames';

function WithNames({ children }) {
  return getNames() ? children : <Navigate to="/names?next=/write" replace />;
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <Routes>
        <Route path="/" element={<IntroScreen />} />
        <Route path="/pick-companion" element={<PickCompanionScreen />} />
        <Route path="/home" element={<HomeScreen />} />
        <Route path="/open" element={<OpenLetterScreen />} />
        <Route path="/kept/:encoded" element={<OpenLetterScreen />} />
        <Route path="/reply" element={<ReplyLetterScreen />} />
        <Route path="/feelings" element={<Navigate to="/home" replace />} />
        <Route path="/letters" element={<LettersScreen />} />
        <Route path="/read" element={<ReadLetterScreen />} />
        <Route path="/read/:feeling" element={<Navigate to="/letters" replace />} />
        <Route path="/names" element={<NamesScreen />} />
        <Route path="/write" element={<WithNames><WriteLetterScreen /></WithNames>} />
        <Route path="/calm" element={<CalmScreen />} />
        <Route path="/listen" element={<ListenScreen />} />
        <Route path="/calm/breathe" element={<FullScreenCalm experience="breathe" />} />
        <Route path="/calm/hug" element={<FullScreenCalm experience="hug" />} />
        <Route path="/calm/globe" element={<FullScreenCalm experience="globe" />} />
        <Route path="/calm/play" element={<PlayScreen />} />
        <Route path="/letter/:letterId" element={<Navigate to="/letters" replace />} />
        <Route path="/manage/:letterId" element={<Navigate to="/letters" replace />} />
        <Route path="/about" element={<AboutScreen />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </MotionConfig>
  );
}
