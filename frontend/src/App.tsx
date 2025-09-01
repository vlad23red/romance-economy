import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Landing from "./pages/Landing";
import Economy from "./pages/Economy";
import Auth from "./pages/Auth";
import { AuthProvider, useAuth } from "./context/AuthContext";
import type { JSX } from "react";


function Protected({ children }: { children: JSX.Element }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/auth" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/auth" element={<Auth />} />
          <Route path="/" element={<Protected><Landing /></Protected>} />
          <Route path="/economy" element={<Protected><Economy /></Protected>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
