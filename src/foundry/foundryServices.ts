/**
 * foundryServices.ts
 * ----------------------------------------------------------------------------
 * Promise wrappers around the callback-based Foundry Plain JS SDK service APIs.
 *
 * Every SDK call in Foundry follows the same shape:
 *   someObject.someMethod(args..., successCallback, failureCallback)
 * These helpers convert that into async/await-friendly Promises so React
 * components/hooks never deal with raw callbacks.
 *
 * All signatures below are taken directly from the Foundry v9.5 JS SDK docs.
 * ----------------------------------------------------------------------------
 */

// voltmx is a plain-JS global injected by the vendored SDK script — no npm types
declare const voltmx: any;

import { getFoundryClient, normalizeError } from "./foundryClient";

/* ============================ INTEGRATION SERVICE ==========================
 * Docs pattern:
 *   var integrationClient = client.getIntegrationService(serviceName);
 *   integrationClient.invokeOperation(operationName, headers, params,
 *       successCb, failureCb);
 * headers may be null if there are none.
 * ========================================================================== */

export function invokeIntegrationOperation(
  serviceName: string,
  operationName: string,
  params: Record<string, unknown> = {},
  headers: Record<string, string> | null = null
): Promise<any> {
  return new Promise((resolve, reject) => {
    let integrationClient: any;
    try {
      const client = getFoundryClient();
      integrationClient = client.getIntegrationService(serviceName);
    } catch (exception) {
      reject(normalizeError(exception));
      return;
    }

    integrationClient.invokeOperation(
      operationName,
      headers,
      params,
      function onSuccess(result: any) {
        resolve(result);
      },
      function onFailure(error: unknown) {
        reject(normalizeError(error));
      }
    );
  });
}

/* ============================== IDENTITY SERVICE ===========================
 * Docs patterns:
 *   var authClient = client.getIdentityService(providerName);
 *   Basic:  authClient.login({userid, password}, successCb, failureCb);
 *   OAuth:  authClient.login({}, successCb, failureCb);
 *   authClient.getProfile(forceFromServer, successCb, failureCb);
 *   authClient.getBackendToken(forceFromServer, {userid,password}, s, f);
 *   authClient.logout(successCb, failureCb, options);
 *   authClient.getProviderName();  // sync
 *   authClient.getProviderType();  // sync
 * For the Volt MX User Repository, providerName MUST be "userstore".
 * ========================================================================== */

/** Get an identity service (auth) client for a provider. Throws on failure. */
export function getIdentityService(providerName: string): any {
  const client = getFoundryClient();
  return client.getIdentityService(providerName);
}

/**
 * Login. For Basic providers pass {userid, password}. For OAuth/SAML pass {}
 * (or an options object with noPopup/success_url for deep-link flows).
 */
export function login(providerName: string, credentialsOrOptions: any = {}): Promise<any> {
  return new Promise((resolve, reject) => {
    let authClient: any;
    try {
      authClient = getIdentityService(providerName);
    } catch (exception) {
      reject(normalizeError(exception));
      return;
    }
    authClient.login(
      credentialsOrOptions,
      function onSuccess(response: any) {
        resolve(response);
      },
      function onFailure(error: unknown) {
        reject(normalizeError(error));
      }
    );
  });
}

export function getProfile(authClient: any, forceFromServer = false): Promise<any> {
  return new Promise((resolve, reject) => {
    authClient.getProfile(
      forceFromServer,
      function onSuccess(response: any) {
        resolve(response);
      },
      function onFailure(error: unknown) {
        reject(normalizeError(error));
      }
    );
  });
}

export function getBackendToken(
  authClient: any,
  forceFromServer: boolean | undefined,
  credentials: any
): Promise<any> {
  return new Promise((resolve, reject) => {
    authClient.getBackendToken(
      forceFromServer,
      credentials,
      function onSuccess(response: any) {
        resolve(response);
      },
      function onFailure(error: unknown) {
        reject(normalizeError(error));
      }
    );
  });
}

/** Note the SDK's unusual argument order: (successCb, failureCb, options). */
export function logout(authClient: any, options: any = {}): Promise<any> {
  return new Promise((resolve, reject) => {
    authClient.logout(
      function onSuccess(response: any) {
        resolve(response);
      },
      function onFailure(error: unknown) {
        reject(normalizeError(error));
      },
      options
    );
  });
}

/* ============================ ONLINE OBJECT SERVICE ========================
 * OnlineObjectService provides CRUD operations for Foundry Objects (data tables).
 *
 * Critical patterns (HCL Volt MX v10):
 *   1. DataObject: new voltmx.sdk.dto.DataObject(objectName)
 *   2. Write ops: { dataObject: dataObject, headers: {} }  [wrapped in options]
 *   3. Delete: objectService.deleteRecord()  [NOT delete()]
 *   4. Fetch uses OData query syntax or SelectQuery
 * ========================================================================== */

function buildODataQuery(queryObj: Record<string, any>): string {
  const parts: string[] = [];
  if (queryObj.$filter) parts.push(`$filter=${queryObj.$filter}`);
  if (queryObj.$orderby) parts.push(`$orderby=${queryObj.$orderby}`);
  if (queryObj.$top) parts.push(`$top=${queryObj.$top}`);
  if (queryObj.$skip) parts.push(`$skip=${queryObj.$skip}`);
  if (queryObj.$select) parts.push(`$select=${queryObj.$select}`);
  return parts.join("&");
}

export function fetchObjectRecords(
  serviceName: string,
  objectName: string,
  odataQuery: string | Record<string, any> = "",
  headers: Record<string, string> | null = null
): Promise<any> {
  return new Promise((resolve, reject) => {
    try {
      const client = getFoundryClient();
      const objectService = client.getObjectService(serviceName, { access: "online" });
      const dataObject = new voltmx.sdk.dto.DataObject(objectName);

      if (odataQuery) {
        dataObject.odataUrl =
          typeof odataQuery === "string" ? odataQuery : buildODataQuery(odataQuery);
      }

      const options: any = { dataObject };
      if (headers) options.headers = headers;

      objectService.fetch(
        options,
        function onSuccess(response: any) { resolve(response); },
        function onFailure(error: unknown) { reject(normalizeError(error)); }
      );
    } catch (exception) {
      reject(normalizeError(exception));
    }
  });
}

export function createObjectRecord(
  serviceName: string,
  objectName: string,
  data: Record<string, any>,
  headers: Record<string, string> | null = null
): Promise<any> {
  return new Promise((resolve, reject) => {
    try {
      const client = getFoundryClient();
      const objectService = client.getObjectService(serviceName, { access: "online" });
      const dataObject = new voltmx.sdk.dto.DataObject(objectName);
      Object.keys(data).forEach((key) => dataObject.addField(key, data[key]));

      const options: any = { dataObject };
      if (headers) options.headers = headers;

      objectService.create(
        options,
        function onSuccess(response: any) { resolve(response); },
        function onFailure(error: unknown) { reject(normalizeError(error)); }
      );
    } catch (exception) {
      reject(normalizeError(exception));
    }
  });
}

export function updateObjectRecord(
  serviceName: string,
  objectName: string,
  data: Record<string, any>,
  headers: Record<string, string> | null = null
): Promise<any> {
  return new Promise((resolve, reject) => {
    try {
      const client = getFoundryClient();
      const objectService = client.getObjectService(serviceName, { access: "online" });
      const dataObject = new voltmx.sdk.dto.DataObject(objectName);
      Object.keys(data).forEach((key) => dataObject.addField(key, data[key]));

      const options: any = { dataObject };
      if (headers) options.headers = headers;

      objectService.update(
        options,
        function onSuccess(response: any) { resolve(response); },
        function onFailure(error: unknown) { reject(normalizeError(error)); }
      );
    } catch (exception) {
      reject(normalizeError(exception));
    }
  });
}

export function deleteObjectRecord(
  serviceName: string,
  objectName: string,
  primaryKey: Record<string, any>,
  headers: Record<string, string> | null = null
): Promise<any> {
  return new Promise((resolve, reject) => {
    try {
      const client = getFoundryClient();
      const objectService = client.getObjectService(serviceName, { access: "online" });
      const dataObject = new voltmx.sdk.dto.DataObject(objectName);
      Object.keys(primaryKey).forEach((key) => dataObject.addField(key, primaryKey[key]));

      const options: any = { dataObject };
      if (headers) options.headers = headers;

      // CRITICAL: method is deleteRecord, not delete
      objectService.deleteRecord(
        options,
        function onSuccess(response: any) { resolve(response); },
        function onFailure(error: unknown) { reject(normalizeError(error)); }
      );
    } catch (exception) {
      reject(normalizeError(exception));
    }
  });
}

export function invokeObjectCustomVerb(
  serviceName: string,
  objectName: string,
  verbName: string,
  params: Record<string, any> = {},
  headers: Record<string, string> | null = null
): Promise<any> {
  return new Promise((resolve, reject) => {
    try {
      const client = getFoundryClient();
      const objectService = client.getObjectService(serviceName, { access: "online" });
      const dataObject = new voltmx.sdk.dto.DataObject(objectName);
      Object.keys(params).forEach((key) => dataObject.addField(key, params[key]));

      const options: any = { dataObject };
      if (headers) options.headers = headers;

      objectService.customVerb(
        verbName,
        options,
        function onSuccess(response: any) { resolve(response); },
        function onFailure(error: unknown) { reject(normalizeError(error)); }
      );
    } catch (exception) {
      reject(normalizeError(exception));
    }
  });
}

/* =============================== METRICS SERVICE ===========================
 * MetricsService provides analytics, event tracking, and custom metrics.
 *
 * IMPORTANT: Metrics methods are SYNCHRONOUS/FIRE-AND-FORGET (no callbacks).
 * Events are buffered locally and sent to server asynchronously in background.
 *
 * Critical patterns (HCL Volt MX v10):
 *   1. Get service: client.getMetricsService()
 *   2. Events are buffered: configure with setEventConfig()
 *   3. No callbacks: methods return immediately
 *   4. flushEvents() forces immediate send
 * ========================================================================== */

export function getMetricsService(): any {
  const client = getFoundryClient();
  return client.getMetricsService();
}

export function setEventConfig(
  reportingMode = "BUFFER",
  bufferAutoFlushCount = 50,
  maxBufferCount = 200
): void {
  try {
    const metricsService = getMetricsService();
    metricsService.setEventConfig(reportingMode, bufferAutoFlushCount, maxBufferCount);
  } catch (exception) {
    throw normalizeError(exception);
  }
}

/** IMPORTANT: setUserID is called on the voltmx global, not on metricsService. */
export function setMetricsUserId(userId: string): void {
  try {
    voltmx.setUserID(userId);
  } catch (exception) {
    throw normalizeError(exception);
  }
}

export function sendEvent(
  eventType: string,
  eventSubType: string,
  formID: string,
  widgetID: string | null = null,
  flowTag: string | null = null,
  metaInfo: Record<string, any> | null = null
): void {
  try {
    const metricsService = getMetricsService();
    metricsService.sendEvent(eventType, eventSubType, formID, widgetID, flowTag, metaInfo);
  } catch (exception) {
    throw normalizeError(exception);
  }
}

export function setFlowTag(flowTag: string): void {
  try {
    getMetricsService().setFlowTag(flowTag);
  } catch (exception) {
    throw normalizeError(exception);
  }
}

export function clearFlowTag(): void {
  try {
    getMetricsService().clearFlowTag();
  } catch (exception) {
    throw normalizeError(exception);
  }
}

export function getFlowTag(): string | null {
  try {
    return getMetricsService().getFlowTag() as string | null;
  } catch (exception) {
    throw normalizeError(exception);
  }
}

export function reportError(
  errorCode: string,
  errorType: string,
  errorMessage: string,
  errorDetails: string
): void {
  try {
    getMetricsService().reportError(errorCode, errorType, errorMessage, errorDetails);
  } catch (exception) {
    throw normalizeError(exception);
  }
}

export function reportHandledException(
  exceptionCode: string,
  exceptionType: string,
  exceptionMessage: string,
  exceptionDetails: string
): void {
  try {
    getMetricsService().reportHandledException(
      exceptionCode,
      exceptionType,
      exceptionMessage,
      exceptionDetails
    );
  } catch (exception) {
    throw normalizeError(exception);
  }
}

export function flushEvents(): void {
  try {
    getMetricsService().flushEvents();
  } catch (exception) {
    throw normalizeError(exception);
  }
}

export function sendCustomMetrics(groupId: string, data: Record<string, any>): void {
  try {
    getMetricsService().sendCustomMetrics(groupId, data);
  } catch (exception) {
    throw normalizeError(exception);
  }
}
