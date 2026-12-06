import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppProvider } from "@context/AppContext";
import { Header } from "@components/Layout/Header";
import { Footer } from "@components/Layout/Footer";
import { HomePage } from "@pages/HomePage";
import { ResultsPage } from "@pages/ResultsPage";
import { GuideProvider } from "@context/GuideContext";
import { GuideTour } from "@components/Guide/GuideTour";

function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <GuideProvider>
          <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/results" element={<ResultsPage />} />
              </Routes>
            </main>
            <Footer />
          </div>
          <GuideTour />
        </GuideProvider>
      </AppProvider>
    </BrowserRouter>
  );
}

export default App;
