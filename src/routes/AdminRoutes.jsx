import { Routes, Route } from "react-router-dom";

import ProtectedRoute from "../utilities/ProtectedRoute";
import { ROLES } from "../utilities/roles";

import AdminDashboard from '../dashboard_old/AdminDashboard';
import AdminReports from "../AdminDashboard/AdminReports";
import BulkUpload from "../ChecklistModule/BullkUpload";
import ReassignAudits from "../AdminDashboard/ReassignAudits";
import EvidenceScannerMapping from "../AdminDashboard/EvidenceScannerMapping";
import EvidenceTable from "../ChecklistModule/EvidenceTable";
import CreateEvidence from "../ChecklistModule/CreateEvidence";
import DomainTable from "../ChecklistModule/DomainTable";
import CreateDomain from "../ChecklistModule/CreateDomain";
import EditDomain from "../ChecklistModule/EditDomain";
import UserVerification from "../UserVerification/UserVerfication";
import PendingAudits from "../AdminDashboard/PendingAudits";
import RejectedAudits from "../AdminDashboard/RejectedAudits";
import NewAssignedAudit from "../AdminDashboard/AssignedAuditViiew";
import AuditAssignment from "../AdminDashboard/AuditAssignment";
import CreateChecklist from "../AdminDashboard/CreateChecklist";
import ViewChecklist from "../ChecklistModule/ViewChecklist";
import ViewChecklistDetail from "../ChecklistModule/ViewChecklistDetail";
import EditChecklistModule from "../ChecklistModule/EditChecklistModule";
import AddManageTools from "../ChecklistModule/AddManageTools";
import AddManageSubChecks from "../ChecklistModule/AddManageSubChecks";



// Add the remaining Admin component imports

const AdminRoutes = () => {
    return (
        <Routes>
            {/* Admin Dashboard */}
            <Route
                path="/admindashboard"
                element={
                    <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                        <AdminDashboard />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/admin/reports"
                element={
                    <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                        <AdminReports />
                    </ProtectedRoute>
                }
            />

            <Route
                path='/admin/checklist/bulkupload/'
                element={
                    <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                        <BulkUpload />
                    </ProtectedRoute>
                }
            />

            <Route
                path='/admin/audits/resassign/'
                element={
                    <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                        <ReassignAudits />
                    </ProtectedRoute>
                }
            />

            <Route
                path='/evidence/map'
                element={
                    <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                        <EvidenceScannerMapping />
                    </ProtectedRoute>
                }
            />

            {/* <Route
                path='/evidence/map/table'
                element={
                    <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                        <EvidenceScannerMappingTable />
                    </ProtectedRoute>
                }
            /> */}

            <Route
                path="/evidence/view/all"
                element={
                    <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                        <EvidenceTable />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/evidence/create"
                element={
                    <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                        <CreateEvidence />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/domain/view"
                element={
                    <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                        <DomainTable />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/domain/create"
                element={
                    <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                        <CreateDomain />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/domain/edit"
                element={
                    <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                        <EditDomain />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/admindashboard"
                element={
                    <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                        <AdminDashboard />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/admin/verify/users"
                element={
                    <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                        <UserVerification />
                    </ProtectedRoute>
                }
            />


            <Route
                path="/admin/pendingaudits"
                element={
                    <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                        <PendingAudits />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/admin/rejectedaudits"
                element={
                    <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                        <RejectedAudits />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/admin/ongoingaudits"
                element={
                    <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                        <NewAssignedAudit />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/admin/assignaudits"
                element={
                    <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                        <AuditAssignment />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/admin/createChecklist"
                element={
                    <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                        <CreateChecklist />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/admin/viewChecklist"
                element={
                    <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                        <ViewChecklist />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/admin/viewChecklist/:id"
                element={
                    <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                        <ViewChecklistDetail />
                    </ProtectedRoute>
                }
            />


            <Route
                path="/admin/editChecklist/:id"
                element={
                    <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                        <EditChecklistModule />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/admin/tools/"
                element={
                    <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                        <AddManageTools />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/admin/subchecks/"
                element={
                    <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                        <AddManageSubChecks />
                    </ProtectedRoute>
                }
            />
        </Routes>
    );
};

export default AdminRoutes;