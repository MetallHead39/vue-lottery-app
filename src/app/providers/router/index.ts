import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { useSessionStore } from '@/entities/session'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/pages/home').then((m) => m.HomeView),
    meta: {
      title: 'Home',
      layout: 'default',
    },
  },
  {
    path: '/about',
    name: 'about',
    component: () => import('@/pages/about').then((m) => m.AboutView),
    meta: {
      title: 'About Author',
      layout: 'default',
    },
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('@/pages/login').then((m) => m.LoginView),
    meta: {
      title: 'Login',
      layout: 'auth',
    },
  },
  {
    path: '/users',
    name: 'users',
    component: () => import('@/pages/users').then((m) => m.UsersView),
    meta: {
      title: 'Users',
      requiresAuth: true,
      layout: 'default',
    },
  },
  {
    path: '/users/:id',
    name: 'user-detail',
    component: () => import('@/pages/user-details').then((m) => m.UserDetailView),
    props: (route) => ({ id: Number(route.params.id) }),
    meta: {
      title: 'User Profile',
      requiresAuth: true,
      layout: 'default',
    },
    children: [
      {
        path: 'edit',
        name: 'user-edit',
        component: () => import('@/pages/user-edit').then((m) => m.UserEditView),
        props: (route) => ({ id: Number(route.params.id) }),
        meta: {
          title: 'Edit User',
          requiresAuth: true,
          layout: 'default',
        },
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/pages/not-found').then((m) => m.NotFoundView),
    meta: {
      title: '404 Not Found',
      layout: 'default',
    },
  },
]

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  linkActiveClass: 'router-link-active',
  linkExactActiveClass: 'router-link-exact-active',
})

router.beforeEach((to) => {
  const sessionStore = useSessionStore()

  if (to.meta.requiresAuth && !sessionStore.isAuthenticated) {
    return {
      name: 'login',
      query: { redirect: to.fullPath },
    }
  }

  if (to.name === 'login' && sessionStore.isAuthenticated) {
    return { name: 'users' }
  }
})

router.afterEach((to) => {
  const baseTitle = 'Vue Lottery App'
  const title = to.meta.title ? `${to.meta.title} | ${baseTitle}` : baseTitle
  document.title = title
})

export default router
