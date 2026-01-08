import { createRouter } from '@tanstack/react-router'
import { routeTree } from './routeTree.gen'

import { createQueryClient } from './hooks/query-client'

export const getRouter = () => {
  // Create the Query Client instance
  const queryClient = createQueryClient()

  const router = createRouter({
    routeTree,
    
    //Pass the queryClient to the context
    context: {
      queryClient, 
    },

    scrollRestoration: true,
    defaultPreloadStaleTime: 0,
  })

  return router
}