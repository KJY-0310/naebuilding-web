import { BrowserRouter, Routes, Route } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import RequestListPage from "./pages/RequestListPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<div>홈</div>} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/requests" element={<RequestListPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
