/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as auth from "../auth.js";
import type * as http from "../http.js";
import type * as http_actions_googleSheets from "../http_actions/googleSheets.js";
import type * as http_actions_opendatabot from "../http_actions/opendatabot.js";
import type * as http_actions_orders from "../http_actions/orders.js";
import type * as http_actions_products from "../http_actions/products.js";
import type * as lib_labelPricing from "../lib/labelPricing.js";
import type * as lib_packingDuration from "../lib/packingDuration.js";
import type * as lib_pdfFiles from "../lib/pdfFiles.js";
import type * as lib_printPricing from "../lib/printPricing.js";
import type * as lib_roles from "../lib/roles.js";
import type * as lib_sewingDuration from "../lib/sewingDuration.js";
import type * as queries_branding from "../queries/branding.js";
import type * as queries_cutting from "../queries/cutting.js";
import type * as queries_devSeed from "../queries/devSeed.js";
import type * as queries_extraWorks from "../queries/extraWorks.js";
import type * as queries_fabrics from "../queries/fabrics.js";
import type * as queries_invoices from "../queries/invoices.js";
import type * as queries_manipulations from "../queries/manipulations.js";
import type * as queries_materials from "../queries/materials.js";
import type * as queries_movements from "../queries/movements.js";
import type * as queries_orderItemSpec from "../queries/orderItemSpec.js";
import type * as queries_orders from "../queries/orders.js";
import type * as queries_packaging from "../queries/packaging.js";
import type * as queries_planner from "../queries/planner.js";
import type * as queries_products from "../queries/products.js";
import type * as queries_roles from "../queries/roles.js";
import type * as queries_settings from "../queries/settings.js";
import type * as queries_sewerDaysOff from "../queries/sewerDaysOff.js";
import type * as queries_sewing from "../queries/sewing.js";
import type * as queries_specifications from "../queries/specifications.js";
import type * as queries_suppliers from "../queries/suppliers.js";
import type * as queries_users from "../queries/users.js";
import type * as schemas_constants from "../schemas/constants.js";
import type * as schemas_orders from "../schemas/orders.js";
import type * as schemas_prdouction from "../schemas/prdouction.js";
import type * as schemas_storage from "../schemas/storage.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  auth: typeof auth;
  http: typeof http;
  "http_actions/googleSheets": typeof http_actions_googleSheets;
  "http_actions/opendatabot": typeof http_actions_opendatabot;
  "http_actions/orders": typeof http_actions_orders;
  "http_actions/products": typeof http_actions_products;
  "lib/labelPricing": typeof lib_labelPricing;
  "lib/packingDuration": typeof lib_packingDuration;
  "lib/pdfFiles": typeof lib_pdfFiles;
  "lib/printPricing": typeof lib_printPricing;
  "lib/roles": typeof lib_roles;
  "lib/sewingDuration": typeof lib_sewingDuration;
  "queries/branding": typeof queries_branding;
  "queries/cutting": typeof queries_cutting;
  "queries/devSeed": typeof queries_devSeed;
  "queries/extraWorks": typeof queries_extraWorks;
  "queries/fabrics": typeof queries_fabrics;
  "queries/invoices": typeof queries_invoices;
  "queries/manipulations": typeof queries_manipulations;
  "queries/materials": typeof queries_materials;
  "queries/movements": typeof queries_movements;
  "queries/orderItemSpec": typeof queries_orderItemSpec;
  "queries/orders": typeof queries_orders;
  "queries/packaging": typeof queries_packaging;
  "queries/planner": typeof queries_planner;
  "queries/products": typeof queries_products;
  "queries/roles": typeof queries_roles;
  "queries/settings": typeof queries_settings;
  "queries/sewerDaysOff": typeof queries_sewerDaysOff;
  "queries/sewing": typeof queries_sewing;
  "queries/specifications": typeof queries_specifications;
  "queries/suppliers": typeof queries_suppliers;
  "queries/users": typeof queries_users;
  "schemas/constants": typeof schemas_constants;
  "schemas/orders": typeof schemas_orders;
  "schemas/prdouction": typeof schemas_prdouction;
  "schemas/storage": typeof schemas_storage;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
