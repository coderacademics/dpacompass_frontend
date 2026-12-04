import { useState } from 'react'
import './App.css'

import Signup from './login/Signup'
import Signin from './login/Signin'
import { ROLES } from "./utilities/roles";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

import AuditeeDashboard from './dashboard_old/AuditeeDashboard';
import AdminDashboard from './dashboard_old/AdminDashboard';
import AuditorDashboard from './dashboard_old/AuditorDashboard';

import ProtectedRoute from './utilities/ProtectedRoute'
import UserVerification from './UserVerification/UserVerfication';
import PendingApproval from './utilities/PendingApproval'
import CompletedReports from './AuditorDashboard/CompletedAudits';
import RegisterApplication from './AuditeeDashboard/RegisterApplication'
import AuditAssignment from './AdminDashboard/AuditAssignment'
import NewAudits from './AuditorDashboard/NewAudits';
import PendingAudits from './AdminDashboard/PendingAudits'
import RejectedAudits from './AdminDashboard/RejectedAudits'
import RejectedApplications from './AuditeeDashboard/RejectedApplications'
import AssignedAuditView from './AdminDashboard/AssignedAuditViiew'
import ApprovedApplications from './AuditeeDashboard/ApprovedApplications'
import EditApplication from './AuditeeDashboard/EditApplication'
import CreateChecklist from './AdminDashboard/CreateChecklist'
// import ViewChecklist from './AdminDashboard/ViewChecklist'
import EditChecklist from './AdminDashboard/EditChecklist'
import AcceptedAudits from './AuditorDashboard/AcceptedAudits'
import RemediationSigin from './Remediation/RemediationSigin';
import ViewChecklist from './ChecklistModule/ViewChecklist'
import DataBreachScanner from './AuditorDashboard/DataBreachScanner';


import SessionExpiredScreen from './utilities/SessionExpiredScreen';

import SelfCheckConsentScanner
  from "./AuditeeDashboard/Tools/ConsentScanner/SelfCheckConsentScanner";

import ConsentScans
  from "./AuditeeDashboard/Tools/ConsentScanner/ConsentScans";




//  -------------------- NOTIFICATION IMPORTS ----------------- */ 

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import RemediationGate from './Remediation/RemediationGate';
import RemediationForm from './Remediation/RemediationForm';
import RemediationDashboard from './Remediation/RemediationDashboard';
import NewRemediation from './Remediation/NewRemediation';
import PaymentPage from './Remediation/PaymentPage';
import RemediationApplications from './Remediation/RemediationApplications';
import RemediationView from './Remediation/RemediationView';
// import ChecklistModule from './ChecklistModule/ChecklistModule';
import ViewChecklistDetail from './ChecklistModule/ViewChecklistDetail';
import OngoingAudits from './AuditorDashboard/OngoingAudits';
import ViewOngoingAudit from './AuditorDashboard/ViewOngoingAudit';
import ConsentResultViewer from './ConsentScannerModule/ConsentResultViewer';
import ScannerResultViewer from './ConsentScannerModule/ScannerResultViewer';
import DomainTable from './ChecklistModule/DomainTable';
import CreateDomain from './ChecklistModule/CreateDomain';
import EditDomain from './ChecklistModule/EditDomain';
import EvidenceTable from './ChecklistModule/EvidenceTable';
import CreateEvidence from './ChecklistModule/CreateEvidence';
import CreateChecklistModule from './ChecklistModule/CreateChecklist';
import EditChecklistModule from './ChecklistModule/EditChecklistModule';
import EvidenceScannerMapping from './AdminDashboard/EvidenceScannerMapping';
import EvidenceScannerMappingTable from './AdminDashboard/EvidenceScannerMappingTable';
import PaymentWrapper from './Payment/components/PaymentWrapper';
import PendingAssignments from './AuditorDashboard/PendingAssignments';
import DeclinedAudits from './AuditorDashboard/DeclinedAudits';
import ReassignAudits from './AdminDashboard/ReassignAudits';





// ---------------------------KEYWORD MANAGEMENT----------------------------

import KeywordManagement from "./AdminDashboard/ToolsManagement/DataBreachScanner/KeywordManagement/KeywordManagement";


import AuditorChecklistPage from "./AuditorWorkspace/AuditorChecklistPage";

/*-------------------TESTING CONSENT MANAGEMENT V2.0----------*/
import ConsentAuditDemo from "./ConsentScannerModule/Consent2.0/pages/ConsentAuditDemo";

// ----------------------CONSENT--------------------------------
import ConsentScanner from './ConsentScannerModule/Consent2.0/components/ConsentScanner';
import BulkUpload from './ChecklistModule/BullkUpload';
import ConsentAutoAudit from './ConsentScannerModule/Consent2.0/components/ConsentAutoAudit';
import LearnDPDP from './AuditeeDashboard/LearnDPDP';
import CompletedAudits from './AuditorDashboard/CompletedAudits';
import SelfCheckDataBreachScanner from './AuditeeDashboard/Tools/BreachScanner/SelfCheckDataBreachScanner';
import ProfilePage from './Profile/ProfilePage';
import SelfCheckConsentScanResult from './AuditeeDashboard/Tools/ConsentScanner/SelfCheckConsentScanResult';
import InProgressAudits from './AuditorDashboard/InProgressAudits';
import DataBreachScanConfig from './AuditorDashboard/DataBreachScanConfig';
import SelfCheckDataBreachScans from './AuditeeDashboard/Tools/BreachScanner/SelfCheckDataBreachScans';
import SelfCheckDataBreachResult from './AuditeeDashboard/Tools/BreachScanner/SelfCheckDataBreachResult';
import DataBreachScannerResult from './AuditorDashboard/DataBreachScannerResult';
import AdminReports from './AdminDashboard/AdminReports';
import PendingApplications from './AuditeeDashboard/PendingApplications';
import OnProgressAudits from './AuditeeDashboard/OnProgressAudits';
import AuditeePublishedReports from './AuditeeDashboard/AuditeePublishedReport';



//  ------------------------------------------ NEW UI -------------------------------------
import NewUIRoot from './new_ui/app/NewUIRoot';
import DashboardLayout from "./dashboard_/DashboardLayout";
import SelfCheckScansPage from './AuditeeDashboard/SelfCheckScansPage';


// ----------------------------------------- TEST ---------------------------------------- 
import ConsentScanStepResults from './AuditeeDashboard/StaticPage/ConsentScanStepResults';
import ConsolidatedSelfCheckReport from './AuditeeDashboard/ConsolidatedSelfCheckReport';
import AdminRoutes from './routes/AdminRoutes';






/* ------------------ ROLE BASED REDIRECT ------------------ */
const getDashboardRoute = () => {
  let user = null;

  try {
    user = JSON.parse(localStorage.getItem("user") || "null");
  } catch (error) {
    console.error("Invalid user data:", error);
  }

  const role = Number(user?.role);

  if (role === ROLES.ADMIN) {
    return "/admindashboard";
  }

  if (role === ROLES.AUDITOR) {
    return "/auditdashboard";
  }

  if (role === ROLES.AUDITEE) {
    return "/devdashboard";
  }

  return "/signin";
};

/* ------------------ PUBLIC ROUTE ------------------ */
const PublicRoute = ({ children }) => {
  const access = localStorage.getItem("access");

  if (access) {
    return <Navigate to={getDashboardRoute()} replace />;
  }

  return children;
};

/* ------------------ ROOT REDIRECT ------------------ */
const RootRedirect = () => {
  const access = localStorage.getItem("access");

  if (access) {
    return <Navigate to={getDashboardRoute()} replace />;
  }

  return <Navigate to="/signin" replace />;
};

function App() {
  return (
    <>
      <ToastContainer
        position="top-right"
        autoClose={2500}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
        theme="dark"
      />
      <Router>
        <Routes>

          {/* ROOT */}
          <Route path="/" element={<RootRedirect />} />

          {/* REMEDIATION ROUTES  */}
          <Route
            path="/remediation/signin"
            element={<RemediationSigin />}
          />
          <Route path='/remediation/gate' element={<RemediationGate />} />
          <Route path='/remediation/dashboard' element={<RemediationDashboard />} />
          <Route path='/remediation/new' element={<NewRemediation />} />
          <Route path='/remediation/payment' element={<PaymentPage />} />
          <Route path='/remediation/applications' element={<RemediationApplications />} />
          <Route path='/remediation/view/:id' element={<RemediationView />} />

          {/* AUTH ROUTES */}
          <Route
            path="/signin"
            element={
              <PublicRoute>
                <Signin />
              </PublicRoute>
            }
          />
          <Route
            path="/result"
            element={<ConsentScanStepResults />} />
          <Route
            path="/signup"
            element={
              <PublicRoute>
                <Signup />
              </PublicRoute>
            }
          />

          <Route path='/pending' element={<PendingApproval />} />

          {/* ------------------------ PROFILE ROUTES ---------------------- */}

          <Route
            path="/profile"
            element={
              <ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.AUDITOR, ROLES.AUDITEE]}>
                <ProfilePage />
              </ProtectedRoute>
            }
          />

          {/* ---------------- ADMIN ---------------- */}

         <Route path="/*" element={<AdminRoutes />} />


          {/* ---------------- auditee ---------------- */}


          <Route
            path="/application/pending"
            element={
              <ProtectedRoute allowedRoles={[ROLES.AUDITEE]}>
                <PendingApplications />
              </ProtectedRoute>
            }
          />

          <Route
            path="/application/inprogress"
            element={
              <ProtectedRoute allowedRoles={[ROLES.AUDITEE]}>
                <OnProgressAudits />
              </ProtectedRoute>
            }
          />

          <Route
            path="/application/published-reports"
            element={
              <ProtectedRoute allowedRoles={[ROLES.AUDITEE]}>
                <AuditeePublishedReports />
              </ProtectedRoute>
            }
          />
          <Route
            path="/user/self-check/breach-scans/:publicAuditId/result"
            element={
              <ProtectedRoute allowedRoles={[ROLES.AUDITEE]}>
                <SelfCheckDataBreachResult />
              </ProtectedRoute>
            }
          />

          <Route
            path="/user/self-check/breach-scans"
            element={
              <ProtectedRoute allowedRoles={[ROLES.AUDITEE]}>
                <SelfCheckDataBreachScans />
              </ProtectedRoute>
            }
          />

          {/* <Route
            path="/user/self-check/scans/:publicAuditId/results"
            element={
              <ProtectedRoute allowedRoles={[ROLES.AUDITEE]}>
                <SelfCheckScanResult />
              </ProtectedRoute>
            }
          /> */}
          <Route
            path="/user/self-check/scans/:publicAuditId/consent-results"
            element={
              <ProtectedRoute allowedRoles={[ROLES.AUDITEE, ROLES.AUDITOR]}>
                <SelfCheckConsentScanResult />
              </ProtectedRoute>
            }
          />

          <Route
            path="/user/self-check/results/:publicAuditId"
            element={<ConsolidatedSelfCheckReport />}
          />
          {/* <Route
            path="/user/self-check/scans/:publicAuditId/results"
            element={
              <ProtectedRoute allowedRoles={[ROLES.AUDITEE]}>
                <ConsentAutoAudit />
              </ProtectedRoute>
            }
          /> */}

          <Route
            path="/user/self-check/consent-scanner"
            element={
              <ProtectedRoute allowedRoles={[ROLES.AUDITEE]}>
                <SelfCheckConsentScanner />
              </ProtectedRoute>
            }
          />

          <Route
            path="/user/self-check/data-breach-scanner"
            element={
              <ProtectedRoute allowedRoles={[ROLES.AUDITEE]}>
                <SelfCheckDataBreachScanner />
              </ProtectedRoute>
            }
          />

          <Route
            path="/user/self-check/scans"
            element={
              <ProtectedRoute allowedRoles={[ROLES.AUDITEE]}>
                <ConsentScans />
              </ProtectedRoute>
            }
          />
          <Route path="/learndpdp" element={
            <ProtectedRoute allowedRoles={[ROLES.AUDITOR, ROLES.AUDITEE]}>
              <LearnDPDP />
            </ProtectedRoute>
          } />
          <Route path="/payment" element={
            <ProtectedRoute allowedRoles={[ROLES.AUDITEE]}>
              <PaymentWrapper />
            </ProtectedRoute>
          } />
          <Route
            path="/devdashboard"
            element={
              <ProtectedRoute allowedRoles={[ROLES.AUDITEE]}>
                <AuditeeDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path='/user/register'
            element={
              <ProtectedRoute allowedRoles={[ROLES.AUDITEE]}>
                <RegisterApplication />
              </ProtectedRoute>
            }
          />

          <Route
            path='/user/rejectedaudits'
            element={
              <ProtectedRoute allowedRoles={[ROLES.AUDITEE]}>
                <RejectedApplications />
              </ProtectedRoute>
            }
          />

          <Route
            path='/user/approvedaudits'
            element={
              <ProtectedRoute allowedRoles={[ROLES.AUDITEE]}>
                <ApprovedApplications />
              </ProtectedRoute>
            }
          />

          <Route
            path='/user/editapplication/:id'
            element={
              <ProtectedRoute allowedRoles={[ROLES.AUDITEE]}>
                <EditApplication />
              </ProtectedRoute>
            }
          />

          <Route
            path="/user/self-check/results"
            element={
              <ProtectedRoute allowedRoles={[ROLES.AUDITEE]}>
                <SelfCheckScansPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/consent-scan-results"
            element={
              <ProtectedRoute allowedRoles={[ROLES.AUDITEE]}>
                <ConsentScanStepResults />
              </ProtectedRoute>
            }
          />

          {/* ---------------- AUDITOR ---------------- */}

          <Route
            path="/auditor-workspace/:publicAuditId"
            element={
              <ProtectedRoute allowedRoles={[ROLES.AUDITOR]}>
                <DashboardLayout role="auditor">
                  <AuditorChecklistPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/auditor/acceptedAudits"
            element={
              <ProtectedRoute allowedRoles={[ROLES.AUDITOR]}>
                <DashboardLayout role="auditor">
                  <AcceptedAudits />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/auditor/pendingAudits"
            element={
              <ProtectedRoute allowedRoles={[ROLES.AUDITOR]}>
                <DashboardLayout role="auditor">
                  <PendingAssignments />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/auditor/completedaudits"
            element={
              <ProtectedRoute allowedRoles={[ROLES.AUDITOR]}>
                <DashboardLayout role="auditor">
                  <CompletedAudits />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/auditor/completed-reports"
            element={
              <ProtectedRoute allowedRoles={[ROLES.AUDITOR]}>
                <CompletedReports />
              </ProtectedRoute>
            }
          />
          <Route
            path="/user/data-breach-scan/:publicAuditId/result"
            element={
              <ProtectedRoute allowedRoles={[ROLES.AUDITOR]}>
                <DataBreachScannerResult />
              </ProtectedRoute>
            }
          />

          <Route
            path="/data-breach-scan-config/:auditId"
            element={
              <ProtectedRoute allowedRoles={[ROLES.AUDITOR]}>
                <DataBreachScanConfig />
              </ProtectedRoute>
            }
          />
          {/* 
          <Route
            path="/auditor-workspace/:publicAuditId"
            element={
              <ProtectedRoute allowedRoles={[ROLES.AUDITOR]}>
                <AuditorChecklistPage />
              </ProtectedRoute>
            }
          /> */}

          <Route
            path="/auditor/inprogress"
            element={
              <ProtectedRoute allowedRoles={[ROLES.AUDITOR]}>
                <DashboardLayout role="auditor">
                  <InProgressAudits />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          <Route path='/auditor/declinedAudits' element={
            <ProtectedRoute allowedRoles={[ROLES.AUDITOR]}>
              <DashboardLayout role="auditor">
                <DeclinedAudits />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route
            path='/auditor/databreachscanner/'
            element={
              <ProtectedRoute allowedRoles={[ROLES.AUDITOR]}>
                <DashboardLayout role="auditor">
                  <DataBreachScanner />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path='/auditor/consentscanner/'
            element={
              <ProtectedRoute allowedRoles={[ROLES.AUDITOR]}>
                <DashboardLayout role="auditor">
                  <ConsentScanner />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/consent-management/:publicAuditId"
            element={
              <ProtectedRoute allowedRoles={[ROLES.AUDITOR]}>
                <ConsentAutoAudit />
              </ProtectedRoute>
            }
          />
          {/* <Route
            path="/consent-auto-audit"
            element={
              <ProtectedRoute allowedRoles={[ROLES.AUDITOR]}>
                <ConsentAutoAudit />
              </ProtectedRoute>
            }
          />

          <Route
            path="/consent-scanner/:auditId"
            element={
              <ProtectedRoute allowedRoles={[ROLES.AUDITOR]}>
                <ConsentAuditDemo />
              </ProtectedRoute>
            }
          /> */}

          {/* <Route
            path='/admin/consentv2/demo'
            element={
              <ProtectedRoute allowedRoles={[ROLES.AUDITOR]}>
                <ConsentAuditDemo />
              </ProtectedRoute>
            }
          /> */}

          <Route path='/consent/view/' element={
            <ProtectedRoute allowedRoles={[ROLES.AUDITOR]}>
              <ScannerResultViewer />
            </ProtectedRoute>
          } />


          <Route
            path="/auditdashboard"
            element={
              <ProtectedRoute allowedRoles={[ROLES.AUDITOR]}>
                <AuditorDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/auditor/newaudits"
            element={
              <ProtectedRoute allowedRoles={[ROLES.AUDITOR]}>
                <NewAudits />
              </ProtectedRoute>
            }
          />

          <Route
            path="/auditor/acceptedAudits"
            element={
              <ProtectedRoute allowedRoles={[ROLES.AUDITOR]}>
                <AcceptedAudits />
              </ProtectedRoute>
            }
          />
          <Route path='/auditor/pendingAudits'
            element={
              <ProtectedRoute allowedRoles={[ROLES.AUDITOR]}>
                <PendingAssignments />
              </ProtectedRoute>
            } />
          <Route
            path="/auditor/ongoingaudits"
            element={
              <ProtectedRoute allowedRoles={[ROLES.AUDITOR]}>
                <OngoingAudits />
              </ProtectedRoute>
            }
          />

          <Route
            path='/auditor/ongoing/:id'
            element={
              <ProtectedRoute allowedRoles={[ROLES.AUDITOR]}>
                <ViewOngoingAudit />
              </ProtectedRoute>
            }
          />


          <Route
            path="/new-ui/*"
            element={
              <ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.AUDITOR, ROLES.AUDITEE]}>
                <NewUIRoot />
              </ProtectedRoute>
            }
          />
        </Routes>
        <SessionExpiredScreen />
      </Router>
    </>

  )
}

export default App;