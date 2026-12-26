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
import AboutScreen from './screens/AboutScreen';
import NamesScreen from './screens/NamesScreen';
import OpenLetterScreen from './screens/OpenLetterScreen';
import { getNames } from './utils/personNames';

function WithNames({ children }) {
  return getNames() ? children : <Navigate to="/names?first=1" replace />;
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <Routes>
        <Route path="/" element={<IntroScreen />} />
        <Route path="/pick-companion" element={<PickCompanionScreen />} />
        <Route path="/home" element={<WithNames><HomeScreen /></WithNames>} />
        <Route path="/open" element={<OpenLetterScreen />} />
        <Route path="/kept/:encoded" element={<OpenLetterScreen />} />
        <Route path="/reply" element={<ReplyLetterScreen />} />
        <Route path="/feelings" element={<Navigate to="/home" replace />} />
        <Route path="/letters" element={<WithNames><LettersScreen /></WithNames>} />
        <Route path="/read/:feeling" element={<WithNames><ReadLetterScreen /></WithNames>} />
        <Route path="/names" element={<NamesScreen />} />
        <Route path="/write" element={<WithNames><WriteLetterScreen /></WithNames>} />
        <Route path="/calm" element={<WithNames><CalmScreen /></WithNames>} />
        <Route path="/letter/:letterId" element={<Navigate to="/letters" replace />} />
        <Route path="/manage/:letterId" element={<Navigate to="/letters" replace />} />
        <Route path="/about" element={<AboutScreen />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </MotionConfig>
  );
}
