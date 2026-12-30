import { Routes, Route, Outlet } from 'react-router-dom';
import Portfolio from './pages/Portfolio';
import BackToPortfolio from './components/BackToPortfolio';

import FinanceTracker from './projects/01-finance-tracker/FinanceTracker';
import FlashcardQuiz from './projects/02-flashcard-quiz/FlashcardQuiz';
import RecipePlanner from './projects/03-recipe-planner/RecipePlanner';
import PomodoroBoard from './projects/04-pomodoro-board/PomodoroBoard';
import ResumeBuilder from './projects/05-resume-builder/ResumeBuilder';
import MovieDashboard from './projects/06-movie-dashboard/MovieDashboard';
import CityGuide from './projects/07-city-guide/CityGuide';
import WeatherOutfit from './projects/08-weather-outfit/WeatherOutfit';
import TypingGame from './projects/09-typing-game/TypingGame';
import HabitTracker from './projects/10-habit-tracker/HabitTracker';

function ProjectLayout() {
  return (
    <>
      <Outlet />
      <BackToPortfolio />
    </>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Portfolio />} />
      <Route element={<ProjectLayout />}>
        <Route path="/projects/finance" element={<FinanceTracker />} />
        <Route path="/projects/flashcards" element={<FlashcardQuiz />} />
        <Route path="/projects/recipes" element={<RecipePlanner />} />
        <Route path="/projects/pomodoro" element={<PomodoroBoard />} />
        <Route path="/projects/resume" element={<ResumeBuilder />} />
        <Route path="/projects/movies" element={<MovieDashboard />} />
        <Route path="/projects/city-guide" element={<CityGuide />} />
        <Route path="/projects/weather" element={<WeatherOutfit />} />
        <Route path="/projects/typing" element={<TypingGame />} />
        <Route path="/projects/habits" element={<HabitTracker />} />
      </Route>
    </Routes>
  );
}
