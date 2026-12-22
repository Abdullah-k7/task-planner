import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import Addproject from '@/views/Addproject.vue'
import EditProject from '@/views/EditProject.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'Home',
      component: HomeView,
    },
    {
      path: '/add',
      name: 'AddProject',
      component: Addproject,
    },
    {
      path: '/edit/:id',
      name: 'EditProject',
      component: EditProject,
      props: true,
    },

  ],
})

export default router
