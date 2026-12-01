import { Outlet } from "react-router-dom";

import Sidebar from "./Sidebar";
import LanguageSwitcher from "./LanguageSwitcher";

export default function AppLayout() {
    return (
        <div className="app-layout">
            <Sidebar />

            <main className="main-content">
                <header className="top-bar">
                    <LanguageSwitcher />
                </header>

                <Outlet />
            </main>
        </div>
    );
}