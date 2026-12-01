import { NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";

import {
    Zap,
    LayoutDashboard,
    CalendarDays,
    Leaf,
} from "lucide-react";

const navigation = [
    {
        path: "/",
        label: "navigation.dashboard",
        icon: LayoutDashboard,
    },
    {
        path: "/smart-charging",
        label: "navigation.smartCharging",
        icon: Zap,
    },
    {
        path: "/reservations",
        label: "navigation.reservations",
        icon: CalendarDays,
    },
];

export default function Sidebar() {
    const { t } = useTranslation();

    return (
        <aside className="sidebar">
            <NavLink to="/" className="brand">
                <div className="brand-icon">
                    <Zap size={23} />
                </div>

                <div>
                    <span className="brand-name">
                        EcoCharge
                    </span>

                    <span className="brand-subtitle">
                        {t("layout.subtitle")}
                    </span>
                </div>
            </NavLink>

            <span className="nav-label">
                {t("layout.workspace")}
            </span>

            <nav className="navigation">
                {navigation.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        end={item.path === "/"}
                        className={({ isActive }) =>
                            `nav-link ${isActive ? "active" : ""}`
                        }
                    >
                        <item.icon size={20} />
                        <span>{t(item.label)}</span>
                    </NavLink>
                ))}
            </nav>

            <div className="sidebar-footer">
                <Leaf size={20} />

                <div>
                    <strong>
                        {t("layout.energyNetwork")}
                    </strong>

                    <p>{t("layout.dataSource")}</p>
                </div>
            </div>
        </aside>
    );
}