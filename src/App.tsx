import { BrowserRouter, Routes, Route} from "react-router-dom";
import BookView from "./pages/BookView";
import Main from "./pages/Main";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Main />} />
        <Route path="/book/:nombre" element={<BookView />} />
      </Routes>
    </BrowserRouter>
  );
}
