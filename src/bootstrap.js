/**
 * ELM module bootstrap — load order matches original ml.html bundle.
 * Modules register themselves on window / ELMSPA.
 */
import './react-globals.js';
import './design-system/eds.js';
import './design-system/icons.js';
import './design-system/popover-positioner.js';
import './design-system/datepicker-kbd.js';
import './shell/spa.js';
import './data/cycles.js';
import './components/PermRequestModal.js';
import './data/permStore.js';
import './data/gnbConfig.js';
import './shell/AppShell.js';
import './pages/Home/HomePage.js';
import './pages/Cycles/CyclesPage.js';
import './pages/CycleDetail/CycleDetailPage.js';
import './pages/Permissions/PermissionsPage.js';
import './pages/MyPermissions/MyPermissionsPage.js';
import './pages/CreateCycle/CreateCyclePage.js';
import './pages/Project/ProjectPage.js';
import './pages/StubScreens/StubScreens.js';
import './components/UnitSelect.js';
import './components/SpecInput.js';
import './data/roadmap.js';
import './data/roadmapOverview.js';
import './components/RoadmapSheet.js';
import './components/RoadmapOverview.js';
import './pages/ProductRoadmap/ProductRoadmapPage.js';
import './pages/ProductRoadmap/ProcessRoadmapPage.js';
import './demo/DemoGuide.js';
