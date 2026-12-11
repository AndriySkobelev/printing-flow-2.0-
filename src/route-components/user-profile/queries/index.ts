import { useQuery } from '@tanstack/react-query'
import { convexQuery } from '@convex-dev/react-query'
import { api } from 'convex/_generated/api'
import { type Id } from 'convex/_generated/dataModel'

export const useGetRoles = (enabled = true) =>
  useQuery(convexQuery(api.queries.roles.getRoles, enabled ? {} : 'skip'))

export const useGetSpecifications = () =>
  useQuery(convexQuery(api.queries.specifications.getSpecifications, {}))

export const useGetWorkCalendar = (userId: Id<'users'>, from: number, to: number) =>
  useQuery(convexQuery(api.queries.workCalendar.getWorkCalendar, { userId, from, to }))
