import { Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import Landing from "@/pages/Landing";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Dashboard from "@/pages/Dashboard";
import ImageDetect from "@/pages/ImageDetect";
import VideoDetect from "@/pages/VideoDetect";
import History from "@/pages/History";
import Reports from "@/pages/Reports";
import SlotAnnotator from "@/pages/SlotAnnotator";
import Admin from "@/pages/Admin";
import Protected from "@/components/Protected";
export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Landing/>}/>
        <Route path="/login" element={<Login/>}/>
        <Route path="/register" element={<Register/>}/>
        <Route path="/dashboard" element={<Protected><Dashboard/></Protected>}/>
        <Route path="/image" element={<Protected><ImageDetect/></Protected>}/>
        <Route path="/video" element={<Protected><VideoDetect/></Protected>}/>
        <Route path="/history" element={<Protected><History/></Protected>}/>
        <Route path="/reports" element={<Protected><Reports/></Protected>}/>
        <Route path="/slots" element={<Protected><SlotAnnotator/></Protected>}/>
        <Route path="/admin" element={<Protected admin><Admin/></Protected>}/>
        <Route path="*" element={<Navigate to="/"/>}/>
      </Routes>
    </AuthProvider>
  );
}
