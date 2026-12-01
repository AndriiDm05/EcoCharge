import { lazy, Suspense } from "react";
import { useTranslation } from "react-i18next";

import {
    BrowserRouter,
    Routes,
    Route,
    Navigate,
} from "react-router-dom";

import { RefreshCw } from "lucide-react";

import AppLayout from "../components/AppLayout";

const DashboardPage = lazy(
    () => import("../pages/DashboardPage")
);

const SmartChargingPage = lazy(
    () => import("../pages/SmartChargingPage")
);

const ReservationsPage = lazy(
    () => import("../pages/ReservationsPage")
);

function PageLoader() {
    const { t } = useTranslation();

    return (
        <div className="card loading-message" role="status">
            <RefreshCw
                size={26}
                className="spinning"
            />

            <p>{t("common.loading")}</p>
        </div>
    );
}

export default function AppRoutes() {
    return (
        <BrowserRouter>
            <Routes>
                <Route element={<AppLayout />}>
                    <Route
                        index
                        element={
                            <Suspense fallback={<PageLoader />}>
                                <DashboardPage />
                            </Suspense>
                        }
                    />

                    <Route
                        path="smart-charging"
                        element={
                            <Suspense fallback={<PageLoader />}>
                                <SmartChargingPage />
                            </Suspense>
                        }
                    />

                    <Route
                        path="reservations"
                        element={
                            <Suspense fallback={<PageLoader />}>
                                <ReservationsPage />
                            </Suspense>
                        }
                    />

                    <Route
                        path="*"
                        element={<Navigate to="/" replace />}
                    />
                </Route>
            </Routes>
        </BrowserRouter>
    );
}