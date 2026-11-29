import { Header } from "./components/sections/Header.tsx";
import "./App.css";
import { HomePage } from "./components/pages/HomePage.tsx";
import { NotFoundPage } from "./components/pages/NotFoundPage.tsx";
import { Footer } from "./components/sections/Footer.tsx";
import {Routes, Route} from "react-router";
import { ServicesPage } from "./components/pages/ServicesPage.tsx";
import { ScrollToHash } from "./components/utilities/ScrollToHash.tsx";
import { AnnouncementModal } from "./components/utilities/AnnouncementModal.tsx";

function App() {
  return (
    <>
      <ScrollToHash />
      <Header />
      <AnnouncementModal />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="*" element={<NotFoundPage />} />
        <Route path="/servicios" element={<ServicesPage />} />
      </Routes>
      <Footer />
    </>
  );
}

export default App;
