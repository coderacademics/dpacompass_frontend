import ProtectedRoute from "./ProtectedRoute";
import DashboardLayout from "../dashboard_/DashboardLayout";

const ProtectedLayoutRoute = ({
    children,
    allowedRoles = [],
    layoutRole,
}) => {
    return (
        <ProtectedRoute allowedRoles={allowedRoles}>
            {layoutRole ? (
                <DashboardLayout role={layoutRole}>
                    {children}
                </DashboardLayout>
            ) : (
                children
            )}
        </ProtectedRoute>
    );
};

export default ProtectedLayoutRoute;