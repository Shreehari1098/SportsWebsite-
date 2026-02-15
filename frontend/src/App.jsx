import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LoginPage from './Pages/LoginPage';
import SignupPage from './Pages/SignupPage';
import Pagenotfound from './Pages/Pagenotfound';
import HomePage from './Pages/HomePage';
import ProfilePage from './Pages/ProfilePage.jsx';
import EventList from './Pages/EventList.jsx';
import RegisterEvent from './Pages/RegisterEvent.jsx';
import RegisterTeam from './Pages/RegisterTeam.jsx';
import EventTeams from './Pages/TeamsList.jsx';
import ImageGallery from './Pages/ImageGallery.jsx';
import Achievements from './Pages/Achievements.jsx';
import AdminRequest from './Pages/AdminRequest.jsx';
import EditEvent from './Pages/EditEvent.jsx';  // ✅ Added import for EditEvent

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/" element={<HomePage />} />
        <Route path="/homepage" element={<HomePage />} />
        <Route path="/events" element={<EventList />} />
        <Route path="*" element={<Pagenotfound />} />
        <Route path="/addevent" element={<RegisterEvent />} />
        <Route path="/register-team/:event_name" element={<RegisterTeam />} />
        <Route path="/teams/:event_name" element={<EventTeams />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/gallery" element={<ImageGallery />} />
        <Route path="/achievements" element={<Achievements />} />
        <Route path="/admin-request" element={<AdminRequest />} />
        <Route path="/edit-event/:event_id" element={<EditEvent />} /> {/* ✅ Fixed */}
      </Routes>
    </Router>
  );
}

export default App;
