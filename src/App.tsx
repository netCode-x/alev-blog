import { Routes, Route } from 'react-router-dom';
import Layout from '@/components/Layout';
import Home from '@/pages/Home';
import PostDetail from '@/pages/PostDetail';
import About from '@/pages/About';
import NotFound from '@/pages/NotFound';
import Admin from "@/pages/Admin.tsx";
import Login from "@/pages/Login.tsx";
import Milestones from "@/pages/Milestones.tsx";

export default function App() {
    return (
        <Routes>
            <Route element={<Layout/>}>
                <Route index element={<Home/>}/>
                <Route path="post/:slug" element={<PostDetail/>}/>
                <Route path="admin" element={<Admin/>}/>
                <Route path="about" element={<About/>}/>
                <Route path="/login" element={<Login/>}/>
                <Route path="/milestones" element={<Milestones />} />
                <Route path="*" element={<NotFound/>}/>
            </Route>
        </Routes>
    );
}