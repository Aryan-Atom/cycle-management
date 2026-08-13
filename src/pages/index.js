/**
 * SPA pages — each file self-registers with ELMSPA.register('<route-id>', mountFn).
 *
 * Routes:
 *   home | cycles | cycle-detail | permissions | my-permissions
 *   create | project | product-roadmap | item-write
 */
import './Home/HomePage.js';
import './Cycles/CyclesPage.js';
import './CycleDetail/CycleDetailPage.js';
import './Permissions/PermissionsPage.js';
import './MyPermissions/MyPermissionsPage.js';
import './CreateCycle/CreateCyclePage.js';
import './Project/ProjectPage.js';
import './StubScreens/StubScreens.js';
import './ProductRoadmap/ProductRoadmapPage.js';
import './ProductRoadmap/ProcessRoadmapPage.js';
