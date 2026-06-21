/**
 * Types shared across apps. Per shared-packages-conventions, these are inferred
 * from the single source of truth in @a-la-orden/validation — never duplicated.
 */
export type {
  GeoPoint,
  ServiceCategoryNode,
  ServiceCategoryTree,
  PriceType,
  ProviderService,
  ProviderSummary,
  ProviderDetail,
  PaginationQuery,
  Paginated,
  ProviderSearchQuery,
  PaginatedProviderSummary,
  ProviderProfileInput,
  ProviderServiceInput,
  ProviderServiceUpdate,
  BookingStatus,
  BookingRequestInput,
  Booking,
  ReviewInput,
  Review,
  UserRole,
  RoleSelection,
  SignUpInput,
  SignInInput,
  CurrentUser,
} from '@a-la-orden/validation';
