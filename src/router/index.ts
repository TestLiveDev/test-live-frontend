import { createRouter, createWebHistory } from "vue-router"

import { bootstrapAuth, useAuthState } from "../auth"

interface AppBreadcrumbMeta {
  label: string
  paramKeys?: string[]
  toName?: string
}

interface AppRouteMeta {
  breadcrumbs?: AppBreadcrumbMeta[]
  caption?: string
  noShell?: boolean
  public?: boolean
  title?: string
}

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: "/",
      redirect: { name: "projects" },
    },
    {
      path: "/login",
      name: "login",
      component: () => import("../views/LoginView.vue"),
      meta: {
        title: "Login",
        caption: "",
        public: true,
        noShell: true,
      } satisfies AppRouteMeta,
    },
    {
      path: "/projects",
      name: "projects",
      component: () => import("../views/ProjectsView.vue"),
      meta: {
        title: "Projects",
        caption: "",
        breadcrumbs: [{ label: "Projects" }],
      } satisfies AppRouteMeta,
    },
    {
      path: "/projects/:projectId/releases",
      name: "releases",
      component: () => import("../views/ReleasesView.vue"),
      meta: {
        title: "Releases",
        caption: "",
        breadcrumbs: [
          { label: "Projects", toName: "projects" },
          { label: "Releases" },
        ],
      } satisfies AppRouteMeta,
    },
    {
      path: "/projects/:projectId/members",
      name: "project-members",
      component: () => import("../views/ProjectMembersView.vue"),
      meta: {
        title: "Project Members",
        caption: "",
        breadcrumbs: [
          { label: "Projects", toName: "projects" },
          { label: "Releases", toName: "releases", paramKeys: ["projectId"] },
          { label: "Project Members" },
        ],
      } satisfies AppRouteMeta,
    },
    {
      path: "/test-plans",
      redirect: { name: "projects" },
    },
    {
      path: "/test-cases",
      redirect: { name: "projects" },
    },
    {
      path: "/projects/:projectId/library",
      name: "library",
      component: () => import("../views/TestLibraryView.vue"),
      meta: {
        title: "Test Library",
        caption: "",
        breadcrumbs: [
          { label: "Projects", toName: "projects" },
          { label: "Releases", toName: "releases", paramKeys: ["projectId"] },
          { label: "Test Library" },
        ],
      } satisfies AppRouteMeta,
    },
    {
      path: "/projects/:projectId/releases/:releaseId/execution",
      name: "results",
      component: () => import("../views/TestResultsView.vue"),
      meta: {
        title: "Execution",
        caption: "",
        breadcrumbs: [
          { label: "Projects", toName: "projects" },
          { label: "Releases", toName: "releases", paramKeys: ["projectId"] },
          { label: "Execution" },
        ],
      } satisfies AppRouteMeta,
    },
    {
      path: "/:pathMatch(.*)*",
      name: "not-found",
      component: () => import("../views/NotFoundView.vue"),
      meta: {
        title: "Not Found",
        caption: "Страница не найдена.",
        breadcrumbs: [{ label: "Not Found" }],
      } satisfies AppRouteMeta,
    },
  ],
  scrollBehavior() {
    return { top: 0 }
  },
})

router.beforeEach(async (to) => {
  await bootstrapAuth()
  const auth = useAuthState()
  const isPublic = Boolean(to.meta.public)

  if (!auth.isAuthenticated && !isPublic) {
    return {
      name: "login",
      query: { redirect: to.fullPath },
    }
  }

  if (auth.isAuthenticated && to.name === "login") {
    return { name: "projects" }
  }

  return true
})

export default router
