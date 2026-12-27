// server/_core/api.ts
import express from "express";
import { createExpressMiddleware } from "@trpc/server/adapters/express";

// shared/const.ts
var COOKIE_NAME = "webdev_app_session";
var ONE_YEAR_MS = 1e3 * 60 * 60 * 24 * 365;
var AXIOS_TIMEOUT_MS = 3e4;
var UNAUTHED_ERR_MSG = "Please login (10001)";
var NOT_ADMIN_ERR_MSG = "You do not have required permission (10002)";
var OAUTH_STATE_COOKIE = "__Host-oauth_state";
var encodeOAuthState = (state) => btoa(JSON.stringify(state));
var decodeOAuthState = (state) => {
  let decoded;
  try {
    decoded = atob(state);
  } catch {
    return { redirectUri: "" };
  }
  try {
    const parsed = JSON.parse(decoded);
    if (parsed && typeof parsed.redirectUri === "string") return parsed;
  } catch {
  }
  return { redirectUri: decoded };
};

// server/_core/oauth.ts
import { parse as parseCookieHeader2 } from "cookie";
import { randomUUID as randomUUID2 } from "crypto";
import axios2 from "axios";

// server/_core/cookies.ts
function getSessionCookieOptions(_req) {
  return { httpOnly: true, path: "/", sameSite: "none", secure: true };
}

// shared/_core/errors.ts
var HttpError = class extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    this.name = "HttpError";
  }
  statusCode;
};
var ForbiddenError = (msg) => new HttpError(403, msg);

// server/_core/sdk.ts
import axios from "axios";
import { parse as parseCookieHeader } from "cookie";
import { randomUUID } from "crypto";
import { SignJWT, jwtVerify } from "jose";

// server/db.ts
import { and, eq, isNull } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";

// drizzle/schema.ts
import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";
var users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  /** Current Manus team role, separate from this site's role. */
  teamRole: varchar("teamRole", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull()
});

// server/_core/env.ts
var ENV = {
  get appId() {
    return process.env.MANUS_PROJECT_ID ?? "";
  },
  get cookieSecret() {
    return process.env.MANUS_JWT_SECRET ?? "";
  },
  get databaseUrl() {
    return process.env.DATABASE_URL ?? "";
  },
  get oAuthServerUrl() {
    return process.env.MANUS_OAUTH_API_URL ?? "";
  },
  get googleClientId() {
    return process.env.GOOGLE_CLIENT_ID ?? "";
  },
  get googleClientSecret() {
    return process.env.GOOGLE_CLIENT_SECRET ?? "";
  },
  // Preserve the legacy hint when supplied; otherwise roles remain application data.
  get ownerOpenId() {
    return process.env.OWNER_OPEN_ID ?? "";
  },
  get isProduction() {
    return process.env.NODE_ENV === "production";
  },
  get forgeApiUrl() {
    return process.env.MANUS_API_URL ?? "";
  },
  get forgeApiKey() {
    return process.env.MANUS_API_KEY ?? "";
  },
  get groqApiKey() {
    return process.env.GROQ_API_KEY ?? "";
  }
};

// server/db.ts
var IDLE_TIMEOUT_MS = 24e4;
var CONNECTION_LOST_CODES = /* @__PURE__ */ new Set(["PROTOCOL_CONNECTION_LOST", "ECONNRESET", "EPIPE"]);
function isConnectionLost(error) {
  const code = error?.code;
  return typeof code === "string" && CONNECTION_LOST_CODES.has(code);
}
function isReadStatement(query) {
  const sql = typeof query === "string" ? query : query?.sql;
  return typeof sql === "string" && /^\s*(select|show)\b/i.test(sql);
}
function createDb(uri) {
  const pool = mysql.createPool({
    uri,
    connectionLimit: 10,
    // mysql2 closes idle connections only when maxIdle is below connectionLimit.
    maxIdle: 5,
    idleTimeout: IDLE_TIMEOUT_MS
  });
  for (const method of ["query", "execute"]) {
    const run = pool[method].bind(pool);
    const runWithRetry = async (...args) => {
      try {
        return await run(...args);
      } catch (error) {
        if (!isReadStatement(args[0]) || !isConnectionLost(error)) throw error;
        return run(...args);
      }
    };
    Object.assign(pool, { [method]: runWithRetry });
  }
  return drizzle(pool);
}
var _db = null;
async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = createDb(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}
function getAffectedRows(result) {
  const header = Array.isArray(result) ? result[0] : result;
  const affectedRows = header?.affectedRows;
  return typeof affectedRows === "number" ? affectedRows : 0;
}
function isDuplicateEntryError(error) {
  let current = error;
  for (let depth = 0; depth < 4 && current && typeof current === "object"; depth++) {
    const candidate = current;
    if (candidate.code === "ER_DUP_ENTRY" || candidate.errno === 1062) return true;
    current = candidate.cause;
  }
  return false;
}
function safeDbErrorCode(error) {
  let current = error;
  for (let depth = 0; depth < 4 && current && typeof current === "object"; depth++) {
    const candidate = current;
    if (typeof candidate.code === "string" && /^[A-Z0-9_]{1,40}$/.test(candidate.code)) {
      return candidate.code;
    }
    if (typeof candidate.errno === "number" && Number.isInteger(candidate.errno)) {
      return `ERRNO_${candidate.errno}`;
    }
    current = candidate.cause;
  }
  return "UNKNOWN";
}
function buildUserWrite(user) {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }
  const values = {
    openId: user.openId
  };
  const updateSet = {};
  const textFields = ["name", "email", "loginMethod", "teamRole"];
  const assignNullable = (field) => {
    const value = user[field];
    if (value === void 0) return;
    const normalized = value ?? null;
    values[field] = normalized;
    updateSet[field] = normalized;
  };
  textFields.forEach(assignNullable);
  if (user.lastSignedIn !== void 0) {
    values.lastSignedIn = user.lastSignedIn;
    updateSet.lastSignedIn = user.lastSignedIn;
  }
  if (user.role !== void 0) {
    values.role = user.role;
    updateSet.role = user.role;
  } else if (user.openId === ENV.ownerOpenId) {
    values.role = "admin";
    updateSet.role = "admin";
  }
  if (!values.lastSignedIn) {
    values.lastSignedIn = /* @__PURE__ */ new Date();
  }
  if (Object.keys(updateSet).length === 0) {
    updateSet.lastSignedIn = /* @__PURE__ */ new Date();
  }
  return { values, updateSet };
}
async function upsertUser(user) {
  const { values, updateSet } = buildUserWrite(user);
  const db = await getDb();
  if (!db) {
    throw new Error("Database is not available");
  }
  try {
    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet
    });
  } catch (error) {
    console.error(`[Database] Failed to upsert user (${safeDbErrorCode(error)})`);
    throw error;
  }
}
async function createUserIfAbsent(user) {
  const { values } = buildUserWrite(user);
  const db = await getDb();
  if (!db) {
    throw new Error("Database is not available");
  }
  try {
    await db.insert(users).values(values);
    return { inserted: true };
  } catch (error) {
    if (isDuplicateEntryError(error)) {
      return { inserted: false };
    }
    console.error(`[Database] Failed to create user (${safeDbErrorCode(error)})`);
    throw error;
  }
}
async function getUserByOpenId(openId) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return void 0;
  }
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : void 0;
}
async function updateUserTeamRole(openId, expectedRole, teamRole, lastSignedIn) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const result = await db.update(users).set({ teamRole, lastSignedIn }).where(and(
    eq(users.openId, openId),
    expectedRole === null ? isNull(users.teamRole) : eq(users.teamRole, expectedRole)
  ));
  return { updated: getAffectedRows(result) === 1 };
}

// server/_core/sdk.ts
var isNonEmptyString = (value) => typeof value === "string" && value.length > 0;
var EXCHANGE_TOKEN_PATH = `/webdev.v1.WebDevAuthPublicService/ExchangeToken`;
var GET_USER_INFO_PATH = `/webdev.v1.WebDevAuthPublicService/GetUserInfo`;
var GET_USER_INFO_WITH_JWT_PATH = `/webdev.v1.WebDevAuthPublicService/GetUserInfoWithJwt`;
var START_PROVIDER_LOGIN_PATH = `/webdev.v1.WebDevAuthPublicService/StartProviderLogin`;
var DELETE_USER_PATH = `/webdev.v1.WebDevAuthPublicService/DeleteUser`;
var TEAM_ROLE_DEFAULT_TTL_MS = 5 * 6e4;
var TEAM_ROLE_MIN_TTL_MS = 6e4;
var TEAM_ROLE_MAX_TTL_MS = 60 * 6e4;
var TEAM_ROLE_MIN_MAX_STALE_MS = 30 * 6e4;
var TEAM_ROLE_RETRY_MS = 3e4;
var TEAM_ROLE_CACHE_LIMIT = 1e4;
var resolveTeamRoleTtlMs = (rawSeconds) => {
  if (typeof rawSeconds !== "number" || !Number.isFinite(rawSeconds) || rawSeconds <= 0) {
    return TEAM_ROLE_DEFAULT_TTL_MS;
  }
  return Math.min(
    TEAM_ROLE_MAX_TTL_MS,
    Math.max(TEAM_ROLE_MIN_TTL_MS, Math.round(rawSeconds * 1e3))
  );
};
var normalizeTeamRole = (role) => {
  if (!isNonEmptyString(role)) return null;
  return role === "owner" || role === "admin" ? role : "member";
};
var SAFE_ERROR_CODE_RE = /^[A-Z0-9_]{1,40}$/;
function getHttpStatus(error) {
  const status = error?.response?.status;
  return typeof status === "number" && Number.isInteger(status) && status >= 100 && status <= 599 ? status : void 0;
}
function classifyAuthError(error) {
  const httpStatus = getHttpStatus(error);
  if (httpStatus !== void 0) return `HTTP_${httpStatus}`;
  let current = error;
  for (let depth = 0; depth < 4 && current && typeof current === "object"; depth++) {
    const candidate = current;
    if (typeof candidate.code === "string" && SAFE_ERROR_CODE_RE.test(candidate.code)) {
      return candidate.code;
    }
    if (typeof candidate.errno === "number" && Number.isInteger(candidate.errno)) {
      return `ERRNO_${candidate.errno}`;
    }
    if (typeof candidate.statusCode === "number" && Number.isInteger(candidate.statusCode) && candidate.statusCode >= 400 && candidate.statusCode <= 599) {
      return `APP_${candidate.statusCode}`;
    }
    current = candidate.cause;
  }
  return "UNKNOWN";
}
var OAuthService = class {
  constructor(client) {
    this.client = client;
    console.log("[OAuth] Initialized with baseURL:", ENV.oAuthServerUrl);
    if (!ENV.oAuthServerUrl) {
      console.error(
        "[OAuth] ERROR: MANUS_OAUTH_API_URL is not configured! Set MANUS_OAUTH_API_URL environment variable."
      );
    }
  }
  client;
  decodeState(state) {
    return decodeOAuthState(state).redirectUri;
  }
  async getTokenByCode(code, state) {
    const payload = {
      clientId: ENV.appId,
      grantType: "authorization_code",
      code,
      redirectUri: this.decodeState(state)
    };
    const { data } = await this.client.post(
      EXCHANGE_TOKEN_PATH,
      payload
    );
    return data;
  }
  async getUserInfoByToken(token) {
    const { data } = await this.client.post(
      GET_USER_INFO_PATH,
      {
        accessToken: token.accessToken
      }
    );
    return data;
  }
};
var createOAuthHttpClient = () => axios.create({
  baseURL: ENV.oAuthServerUrl,
  timeout: AXIOS_TIMEOUT_MS
});
var SDKServer = class {
  client;
  oauthService;
  // Per-process freshness evidence, not a source of cross-instance identity.
  // Busy entries are pinned: eviction must not permit duplicate upstream calls.
  teamRoles = /* @__PURE__ */ new Map();
  teamRoleTtlMs = TEAM_ROLE_DEFAULT_TTL_MS;
  constructor(client = createOAuthHttpClient()) {
    this.client = client;
    this.oauthService = new OAuthService(this.client);
  }
  applyServerTeamRoleTtl(rawSeconds) {
    this.teamRoleTtlMs = resolveTeamRoleTtlMs(rawSeconds);
  }
  getTeamRoleMaxStaleMs() {
    return Math.max(TEAM_ROLE_MIN_MAX_STALE_MS, this.teamRoleTtlMs * 2);
  }
  roleState(openId) {
    let state = this.teamRoles.get(openId);
    if (state) {
      this.teamRoles.delete(openId);
      this.teamRoles.set(openId, state);
      return state;
    }
    if (this.teamRoles.size >= TEAM_ROLE_CACHE_LIMIT) {
      for (const [id, entry] of this.teamRoles) {
        if (!entry.inFlight && !entry.pendingLogins) {
          this.teamRoles.delete(id);
          break;
        }
      }
      if (this.teamRoles.size >= TEAM_ROLE_CACHE_LIMIT) return void 0;
    }
    state = { role: null, retryAt: 0 };
    this.teamRoles.set(openId, state);
    return state;
  }
  async runRoleSync(state, work) {
    const flight = Promise.resolve().then(work);
    state.inFlight = flight;
    try {
      await flight;
    } catch (error) {
      state.retryAt = Date.now() + TEAM_ROLE_RETRY_MS;
      throw error;
    } finally {
      if (state.inFlight === flight) state.inFlight = void 0;
    }
  }
  async syncOAuthUser(userInfo) {
    if (!isNonEmptyString(userInfo.openId)) throw ForbiddenError("User identity missing");
    const state = this.roleState(userInfo.openId);
    if (!state) throw ForbiddenError("User sync capacity exceeded");
    state.pendingLogins = (state.pendingLogins ?? 0) + 1;
    try {
      while (state.inFlight) await state.inFlight.catch(() => {
      });
      await this.runRoleSync(state, async () => {
        const teamRole = normalizeTeamRole(userInfo.teamRole);
        state.lastSuccess = void 0;
        await upsertUser({
          openId: userInfo.openId,
          name: userInfo.name || null,
          email: userInfo.email ?? null,
          loginMethod: userInfo.loginMethod ?? userInfo.platform ?? null,
          teamRole,
          lastSignedIn: /* @__PURE__ */ new Date()
        });
        state.role = teamRole;
        state.lastSuccess = Date.now();
        state.retryAt = 0;
      });
    } finally {
      state.pendingLogins--;
    }
  }
  async refreshTeamRole(openId, jwtToken, state) {
    if (state.inFlight) return state.inFlight;
    if (Date.now() < state.retryAt) return;
    await this.runRoleSync(state, async () => {
      const current = await getUserByOpenId(openId);
      if (!current) return;
      const currentRole = normalizeTeamRole(current.teamRole);
      if (!currentRole) {
        state.lastSuccess = void 0;
        state.role = null;
        return;
      }
      if (state.role !== currentRole) {
        state.lastSuccess = void 0;
        state.role = currentRole;
      }
      if (state.lastSuccess !== void 0 && Date.now() - state.lastSuccess < this.teamRoleTtlMs) return;
      let teamRole;
      let success = false;
      try {
        const info = await this.getUserInfoWithJwt(jwtToken);
        if (info.openId !== openId) {
          state.lastSuccess = void 0;
          state.retryAt = Date.now() + TEAM_ROLE_RETRY_MS;
          console.warn("[Auth] Team role identity mismatch");
          return;
        }
        this.applyServerTeamRoleTtl(info.teamRoleTtlSeconds);
        teamRole = normalizeTeamRole(info.teamRole);
        success = true;
      } catch (error) {
        const status = getHttpStatus(error);
        if (status === 401) {
          teamRole = null;
        } else {
          if (status !== void 0 && status < 500) {
            state.lastSuccess = void 0;
          }
          state.retryAt = Date.now() + TEAM_ROLE_RETRY_MS;
          console.warn(`[Auth] Team role verification unavailable (${classifyAuthError(error)})`);
          return;
        }
      }
      if (success && teamRole === currentRole && current.teamRole === teamRole) {
        state.role = currentRole;
        state.lastSuccess = Date.now();
        state.retryAt = 0;
        return;
      }
      state.lastSuccess = void 0;
      await updateUserTeamRole(
        openId,
        current.teamRole ?? null,
        teamRole,
        /* @__PURE__ */ new Date()
      );
      const updated = await getUserByOpenId(openId);
      const committedRole = normalizeTeamRole(updated?.teamRole);
      state.role = committedRole;
      state.lastSuccess = success && committedRole === teamRole ? Date.now() : void 0;
      state.retryAt = 0;
    });
  }
  deriveLoginMethod(platforms, fallback) {
    if (fallback && fallback.length > 0) return fallback;
    if (!Array.isArray(platforms) || platforms.length === 0) return null;
    const set = new Set(
      platforms.filter((p) => typeof p === "string")
    );
    if (set.has("REGISTERED_PLATFORM_EMAIL")) return "email";
    if (set.has("REGISTERED_PLATFORM_GOOGLE")) return "google";
    if (set.has("REGISTERED_PLATFORM_APPLE")) return "apple";
    if (set.has("REGISTERED_PLATFORM_MICROSOFT") || set.has("REGISTERED_PLATFORM_AZURE"))
      return "microsoft";
    if (set.has("REGISTERED_PLATFORM_GITHUB")) return "github";
    const first = Array.from(set)[0];
    return first ? first.toLowerCase() : null;
  }
  /**
   * Exchange OAuth authorization code for access token
   * @example
   * const tokenResponse = await sdk.exchangeCodeForToken(code, state);
   */
  async exchangeCodeForToken(code, state) {
    return this.oauthService.getTokenByCode(code, state);
  }
  /**
   * Proves to the platform that the caller is this app's server. The platform
   * accepts each assertion once, so mint one per call.
   */
  async createClientAssertion() {
    const clientAssertion = await new SignJWT({}).setProtectedHeader({ alg: "HS256", typ: "JWT" }).setIssuer(ENV.appId).setSubject(ENV.appId).setAudience(ENV.oAuthServerUrl).setJti(randomUUID()).setExpirationTime("60s").sign(this.getSessionSecret());
    return {
      clientAssertionType: "urn:ietf:params:oauth:client-assertion-type:jwt-bearer",
      clientAssertion
    };
  }
  /**
   * Returns the provider's authorization URL to redirect the browser to. The
   * platform then sends the browser to `redirectUri` with `code` and `state`,
   * or with `error` when the sign-in failed or was cancelled.
   */
  async startProviderLogin(provider, redirectUri, state) {
    const { data } = await this.client.post(
      START_PROVIDER_LOGIN_PATH,
      {
        projectId: ENV.appId,
        provider: `WEBDEV_LOGIN_PROVIDER_${provider.toUpperCase()}`,
        redirectUri,
        state,
        ...await this.createClientAssertion()
      }
    );
    return data.redirectUrl;
  }
  /**
   * Deletes what the platform stores for one of this app's users: the sign-in
   * identities with their name and email, and the tokens. Call it before the
   * app deletes its own rows and clears the session: until it succeeds, a live
   * session recreates the user from the platform's copy. Signing in again
   * creates a new openId.
   */
  async deleteUser(openId) {
    await this.client.post(DELETE_USER_PATH, {
      projectId: ENV.appId,
      openId,
      ...await this.createClientAssertion()
    });
  }
  /**
   * Get user information using access token
   * @example
   * const userInfo = await sdk.getUserInfo(tokenResponse.accessToken);
   */
  async getUserInfo(accessToken) {
    const data = await this.oauthService.getUserInfoByToken({
      accessToken
    });
    const loginMethod = this.deriveLoginMethod(
      data?.platforms,
      data.loginProvider ?? data?.platform ?? data.platform ?? null
    );
    return {
      ...data,
      platform: loginMethod,
      loginMethod
    };
  }
  parseCookies(cookieHeader) {
    if (!cookieHeader) {
      return /* @__PURE__ */ new Map();
    }
    const parsed = parseCookieHeader(cookieHeader);
    return new Map(Object.entries(parsed));
  }
  getSessionSecret() {
    const secret = ENV.cookieSecret;
    if (!secret) throw new Error("MANUS_JWT_SECRET is unavailable");
    return new TextEncoder().encode(secret);
  }
  /**
   * Create a session token for a Manus user openId
   * @example
   * const sessionToken = await sdk.createSessionToken(userInfo.openId);
   */
  async createSessionToken(openId, options = {}) {
    return this.signSession(
      {
        openId,
        appId: ENV.appId,
        name: options.name || ""
      },
      options
    );
  }
  async signSession(payload, options = {}) {
    const issuedAt = Date.now();
    const expiresInMs = options.expiresInMs ?? ONE_YEAR_MS;
    const expirationSeconds = Math.floor((issuedAt + expiresInMs) / 1e3);
    const secretKey = this.getSessionSecret();
    return new SignJWT({
      openId: payload.openId,
      appId: payload.appId,
      name: payload.name
    }).setProtectedHeader({ alg: "HS256", typ: "JWT" }).setIssuedAt(Math.floor(issuedAt / 1e3)).setExpirationTime(expirationSeconds).sign(secretKey);
  }
  async verifySession(cookieValue) {
    if (!cookieValue) {
      console.warn("[Auth] Missing session cookie");
      return null;
    }
    try {
      const secretKey = this.getSessionSecret();
      const { payload } = await jwtVerify(cookieValue, secretKey, {
        algorithms: ["HS256"]
      });
      const { openId, appId, name } = payload;
      if (!isNonEmptyString(openId) || (!isNonEmptyString(appId) || appId !== ENV.appId) || typeof name !== "string") {
        console.warn("[Auth] Session payload missing required fields");
        return null;
      }
      return {
        openId,
        appId,
        name
      };
    } catch (error) {
      console.warn(`[Auth] Session verification failed (${classifyAuthError(error)})`);
      return null;
    }
  }
  async getUserInfoWithJwt(jwtToken) {
    const payload = {
      jwtToken,
      projectId: ENV.appId
    };
    const { data } = await this.client.post(
      GET_USER_INFO_WITH_JWT_PATH,
      payload
    );
    const loginMethod = this.deriveLoginMethod(
      data?.platforms,
      data.loginProvider ?? data?.platform ?? data.platform ?? null
    );
    return {
      ...data,
      platform: loginMethod,
      loginMethod
    };
  }
  async authenticateRequest(req) {
    const cookies = this.parseCookies(req.headers.cookie);
    let sessionToken = cookies.get(COOKIE_NAME);
    if (!sessionToken && req.path.startsWith("/api/scheduled/")) {
      const ticket = cookies.get("app_session_id");
      const identity = await this.verifySession(ticket);
      if (identity?.openId.startsWith(CRON_OPEN_ID_PREFIX)) sessionToken = ticket;
    }
    if (!sessionToken) {
      const authHeader = req.headers.authorization;
      if (typeof authHeader === "string" && authHeader.startsWith("Bearer ")) {
        sessionToken = authHeader.slice(7);
      }
    }
    const session = await this.verifySession(sessionToken);
    if (!session) {
      throw ForbiddenError("Invalid session cookie");
    }
    if (session.openId.startsWith(CRON_OPEN_ID_PREFIX)) {
      const userInfo = await this.getUserInfoWithJwt(sessionToken ?? "");
      const taskUid = userInfo.taskUid ?? null;
      if (!taskUid) {
        throw ForbiddenError("Cron session missing task_uid");
      }
      return buildCronUser(userInfo);
    }
    const sessionUserId = session.openId;
    const signedInAt = /* @__PURE__ */ new Date();
    let user = await getUserByOpenId(sessionUserId);
    let didFirstSync = false;
    let needsReread = false;
    if (!user) {
      const state2 = this.roleState(sessionUserId);
      if (!state2) throw ForbiddenError("User sync capacity exceeded");
      try {
        if (state2.inFlight) {
          await state2.inFlight;
        } else if (Date.now() < state2.retryAt) {
          if (!await getUserByOpenId(sessionUserId)) {
            state2.lastSuccess = void 0;
            throw ForbiddenError("User sync temporarily unavailable");
          }
        } else {
          await this.runRoleSync(state2, async () => {
            if (await getUserByOpenId(sessionUserId)) return;
            state2.lastSuccess = void 0;
            didFirstSync = true;
            const userInfo = await this.getUserInfoWithJwt(sessionToken ?? "");
            if (userInfo.openId !== sessionUserId) throw ForbiddenError("User identity mismatch");
            this.applyServerTeamRoleTtl(userInfo.teamRoleTtlSeconds);
            const teamRole = normalizeTeamRole(userInfo.teamRole);
            const { inserted } = await createUserIfAbsent({
              openId: sessionUserId,
              name: userInfo.name || null,
              email: userInfo.email ?? null,
              loginMethod: userInfo.loginMethod ?? userInfo.platform ?? null,
              teamRole,
              lastSignedIn: signedInAt
            });
            if (inserted) {
              state2.role = teamRole;
              state2.lastSuccess = Date.now();
            } else {
              const winner = await getUserByOpenId(sessionUserId);
              state2.role = normalizeTeamRole(winner?.teamRole);
              state2.lastSuccess = void 0;
            }
            state2.retryAt = 0;
          });
        }
        user = await getUserByOpenId(sessionUserId);
      } catch (error) {
        console.error(`[Auth] Failed to sync user from OAuth (${classifyAuthError(error)})`);
        throw ForbiddenError("Failed to sync user info");
      }
    }
    if (!user) {
      throw ForbiddenError("User not found");
    }
    let state = this.teamRoles.get(sessionUserId);
    if (state?.inFlight) {
      needsReread = true;
      await state.inFlight;
    }
    const initialRole = normalizeTeamRole(user.teamRole);
    if (!didFirstSync && initialRole) {
      const isFreshSnapshot = state?.lastSuccess !== void 0 && state.role === initialRole && user.teamRole === initialRole && Date.now() - state.lastSuccess < this.teamRoleTtlMs;
      if (!isFreshSnapshot) {
        state = this.roleState(sessionUserId);
        if (state && (state.inFlight || Date.now() >= state.retryAt)) {
          needsReread = true;
          await this.refreshTeamRole(sessionUserId, sessionToken ?? "", state);
        }
      }
    }
    await upsertUser({
      openId: user.openId,
      lastSignedIn: signedInAt
    });
    state = this.teamRoles.get(sessionUserId);
    while (state?.inFlight) {
      needsReread = true;
      await state.inFlight;
      state = this.teamRoles.get(sessionUserId);
    }
    if (needsReread) {
      user = await getUserByOpenId(sessionUserId);
      if (!user) throw ForbiddenError("User not found");
    }
    const role = normalizeTeamRole(user.teamRole);
    state = this.teamRoles.get(sessionUserId);
    const verified = state?.lastSuccess !== void 0 && state.role === role && Date.now() - state.lastSuccess <= this.getTeamRoleMaxStaleMs();
    return { ...user, teamRole: role && verified ? role : null };
  }
};
var CRON_OPEN_ID_PREFIX = "cron_";
function buildCronUser(userInfo) {
  const now = /* @__PURE__ */ new Date();
  return {
    id: -1,
    openId: userInfo.openId,
    name: userInfo.name || "Manus Scheduled Task",
    email: null,
    loginMethod: null,
    teamRole: null,
    role: "user",
    createdAt: now,
    updatedAt: now,
    lastSignedIn: now,
    taskUid: userInfo.taskUid ?? void 0,
    isCron: true
  };
}
var sdk = new SDKServer();

// server/_core/oauth.ts
function getQueryParam(req, key) {
  const value = req.query[key];
  return typeof value === "string" ? value : void 0;
}
function publicOrigin(req) {
  const host = String(req.headers["x-original-host"] ?? req.headers["x-forwarded-host"] ?? req.headers.host ?? "").split(",")[0].trim();
  return `${/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host) ? "http" : "https"}://${host}`;
}
async function finishLogin(req, res, user, sessionMs = ONE_YEAR_MS) {
  await sdk.syncOAuthUser(user);
  const sessionToken = await sdk.createSessionToken(user.openId, { name: user.name || "", expiresInMs: sessionMs });
  res.cookie(COOKIE_NAME, sessionToken, { ...getSessionCookieOptions(req), maxAge: sessionMs });
  res.redirect(302, "/");
}
var assertionRejected = (error) => String(
  error?.response?.data?.message ?? ""
).includes("invalid_client");
function logPlatformError(label, error) {
  const hint = assertionRejected(error) ? ": the platform rejected this server's client assertion; check MANUS_JWT_SECRET and MANUS_OAUTH_API_URL" : "";
  console.error(`${label} (${classifyAuthError(error)})${hint}`);
}
function clearOAuthState(res) {
  res.clearCookie(OAUTH_STATE_COOKIE, { path: "/", secure: true, sameSite: "none" });
}
function loginFailed(res, reason) {
  res.redirect(302, `/?login_error=${reason}`);
}
function googleAuthorizationUrl(redirectUri, state) {
  const params = new URLSearchParams({
    client_id: ENV.googleClientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email profile",
    state,
    access_type: "online",
    prompt: "select_account"
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}
async function googleUserFromCode(code, redirectUri) {
  const token = await axios2.post(
    "https://oauth2.googleapis.com/token",
    new URLSearchParams({
      code,
      client_id: ENV.googleClientId,
      client_secret: ENV.googleClientSecret,
      redirect_uri: redirectUri,
      grant_type: "authorization_code"
    }).toString(),
    { headers: { "content-type": "application/x-www-form-urlencoded" }, timeout: 15e3 }
  );
  if (!token.data.access_token) throw new Error("google token missing");
  const profile = await axios2.get(
    "https://openidconnect.googleapis.com/v1/userinfo",
    { headers: { Authorization: `Bearer ${token.data.access_token}` }, timeout: 15e3 }
  );
  if (!profile.data.sub) throw new Error("google subject missing");
  return {
    openId: `google:${profile.data.sub}`,
    name: profile.data.name ?? profile.data.email ?? "Google user",
    email: profile.data.email,
    loginMethod: "google"
  };
}
function registerOAuthRoutes(app) {
  app.get("/api/oauth/start", async (req, res) => {
    const provider = getQueryParam(req, "provider");
    if (provider !== "google" && provider !== "microsoft" && provider !== "github") {
      res.status(400).json({ error: "provider must be google, microsoft or github" });
      return;
    }
    const redirectUri = `${publicOrigin(req)}/api/oauth/callback`;
    const nonce = randomUUID2();
    try {
      if (provider === "google") {
        if (!ENV.googleClientId || !ENV.googleClientSecret) throw new Error("google oauth is not configured");
        const state = encodeOAuthState({ redirectUri, nonce, provider: "google" });
        res.cookie(OAUTH_STATE_COOKIE, nonce, { path: "/", maxAge: 18e5, secure: true, sameSite: "none" });
        res.redirect(302, googleAuthorizationUrl(redirectUri, state));
        return;
      }
      const redirectUrl = await sdk.startProviderLogin(provider, redirectUri, encodeOAuthState({ redirectUri, nonce }));
      res.cookie(OAUTH_STATE_COOKIE, nonce, { path: "/", maxAge: 18e5, secure: true, sameSite: "none" });
      res.redirect(302, redirectUrl);
    } catch (error) {
      logPlatformError("[OAuth] Start failed", error);
      loginFailed(res, classifyAuthError(error) === "HTTP_403" ? "provider_disabled" : "server_error");
    }
  });
  app.get("/api/oauth/callback", async (req, res) => {
    const code = getQueryParam(req, "code");
    const state = getQueryParam(req, "state");
    const loginError = getQueryParam(req, "error");
    if (loginError && !code) {
      const description = getQueryParam(req, "error_description");
      if (description && /^[a-z_]{1,64}$/.test(description)) {
        console.error("[OAuth] Provider rejected the sign-in:", description);
      }
      clearOAuthState(res);
      loginFailed(res, loginError === "access_denied" ? "access_denied" : "server_error");
      return;
    }
    if (!code || !state) {
      res.status(400).json({ error: "code and state are required" });
      return;
    }
    const { nonce } = decodeOAuthState(state);
    const expectedNonce = parseCookieHeader2(req.headers.cookie ?? "")[OAUTH_STATE_COOKIE];
    if (!nonce || nonce !== expectedNonce) {
      loginFailed(res, "server_error");
      return;
    }
    clearOAuthState(res);
    try {
      const decodedState = decodeOAuthState(state);
      const redirectUri = decodedState.redirectUri;
      if (decodedState.provider === "google") {
        const userInfo2 = await googleUserFromCode(code, redirectUri);
        await finishLogin(req, res, userInfo2);
        return;
      }
      const tokenResponse = await sdk.exchangeCodeForToken(code, state);
      const userInfo = await sdk.getUserInfo(tokenResponse.accessToken);
      if (!userInfo.openId) {
        res.status(400).json({ error: "openId missing from user info" });
        return;
      }
      await finishLogin(req, res, userInfo);
    } catch (error) {
      logPlatformError("[OAuth] Callback failed", error);
      loginFailed(res, "server_error");
    }
  });
}

// server/_core/publicConfig.ts
function publicPlatformConfig(env = process.env) {
  return {
    projectId: env.MANUS_PROJECT_ID ?? "",
    oauthPortalUrl: env.MANUS_OAUTH_PORTAL_URL ?? "",
    apiUrl: env.MANUS_API_URL ?? "",
    apiBrowserKey: env.MANUS_API_BROWSER_KEY ?? ""
  };
}
function publicPlatformScript(env = process.env) {
  const json = JSON.stringify(publicPlatformConfig(env)).replaceAll("<", "\\u003c");
  return `window.__MANUS_CONFIG__=${json};`;
}

// server/_core/systemRouter.ts
import { z } from "zod";

// server/_core/notification.ts
import { TRPCError } from "@trpc/server";
var TITLE_MAX_LENGTH = 1200;
var CONTENT_MAX_LENGTH = 2e4;
var trimValue = (value) => value.trim();
var isNonEmptyString2 = (value) => typeof value === "string" && value.trim().length > 0;
var buildEndpointUrl = (baseUrl) => {
  const normalizedBase = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
  return new URL(
    "webdevtoken.v1.WebDevService/SendNotification",
    normalizedBase
  ).toString();
};
var validatePayload = (input) => {
  if (!isNonEmptyString2(input.title)) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Notification title is required."
    });
  }
  if (!isNonEmptyString2(input.content)) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Notification content is required."
    });
  }
  const title = trimValue(input.title);
  const content = trimValue(input.content);
  if (title.length > TITLE_MAX_LENGTH) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: `Notification title must be at most ${TITLE_MAX_LENGTH} characters.`
    });
  }
  if (content.length > CONTENT_MAX_LENGTH) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: `Notification content must be at most ${CONTENT_MAX_LENGTH} characters.`
    });
  }
  return { title, content };
};
async function notifyOwner(payload) {
  const { title, content } = validatePayload(payload);
  if (!ENV.forgeApiUrl) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Notification service URL is not configured."
    });
  }
  if (!ENV.forgeApiKey) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Notification service API key is not configured."
    });
  }
  const endpoint = buildEndpointUrl(ENV.forgeApiUrl);
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        accept: "application/json",
        authorization: `Bearer ${ENV.forgeApiKey}`,
        "content-type": "application/json",
        "connect-protocol-version": "1"
      },
      body: JSON.stringify({ title, content })
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      console.warn(
        `[Notification] Failed to notify owner (${response.status} ${response.statusText})${detail ? `: ${detail}` : ""}`
      );
      return false;
    }
    return true;
  } catch (error) {
    console.warn("[Notification] Error calling notification service:", error);
    return false;
  }
}

// server/_core/trpc.ts
import { initTRPC, TRPCError as TRPCError2 } from "@trpc/server";
import superjson from "superjson";
var t = initTRPC.context().create({
  transformer: superjson
});
var router = t.router;
var publicProcedure = t.procedure;
var requireUser = t.middleware(async (opts) => {
  const { ctx, next } = opts;
  if (!ctx.user) {
    throw new TRPCError2({ code: "UNAUTHORIZED", message: UNAUTHED_ERR_MSG });
  }
  return next({
    ctx: {
      ...ctx,
      user: ctx.user
    }
  });
});
var protectedProcedure = t.procedure.use(requireUser);
var adminProcedure = t.procedure.use(
  t.middleware(async (opts) => {
    const { ctx, next } = opts;
    if (!ctx.user || ctx.user.role !== "admin") {
      throw new TRPCError2({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
    }
    return next({
      ctx: {
        ...ctx,
        user: ctx.user
      }
    });
  })
);

// server/_core/systemRouter.ts
var systemRouter = router({
  health: publicProcedure.input(
    z.object({
      timestamp: z.number().min(0, "timestamp cannot be negative")
    })
  ).query(() => ({
    ok: true
  })),
  notifyOwner: adminProcedure.input(
    z.object({
      title: z.string().min(1, "title is required"),
      content: z.string().min(1, "content is required")
    })
  ).mutation(async ({ input }) => {
    const delivered = await notifyOwner(input);
    return {
      success: delivered
    };
  })
});

// server/ai.ts
import { TRPCError as TRPCError3 } from "@trpc/server";
var MODEL = "llama-3.1-8b-instant";
var GROQ_ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";
var REQUEST_TIMEOUT_MS = 45e3;
var TOOL_INSTRUCTIONS = {
  legendas: "Escreva legendas para Instagram com gancho inicial, desenvolvimento natural e uma chamada para a\xE7\xE3o adequada. Ofere\xE7a uma \xFAnica vers\xE3o bem acabada.",
  videos: "Crie ideias de v\xEDdeos com t\xEDtulo, gancho, formato e uma breve descri\xE7\xE3o pr\xE1tica para execu\xE7\xE3o.",
  nomes: "Sugira nomes de empresas memor\xE1veis, f\xE1ceis de pronunciar em portugu\xEAs e acompanhados de uma justificativa curta.",
  produtos: "Escreva uma descri\xE7\xE3o de produto clara, persuasiva e honesta, destacando benef\xEDcios sem inventar especifica\xE7\xF5es.",
  profissionais: "Redija uma mensagem profissional cordial, objetiva e adequada ao contexto informado.",
  textos: "Escreva um texto claro, natural e bem estruturado de acordo com o objetivo informado.",
  titulos: "Sugira t\xEDtulos chamativos, espec\xEDficos e honestos para o conte\xFAdo informado.",
  assistente: "Ajude a organizar a situa\xE7\xE3o em pr\xF3ximos passos objetivos, fazendo no m\xE1ximo uma pergunta se faltar contexto essencial.",
  negocios: "Sugira ideias de neg\xF3cio realistas conectadas ao contexto informado, com p\xFAblico, problema e primeiro experimento.",
  roteiros: "Crie um roteiro de v\xEDdeo com abertura, desenvolvimento, encerramento e indica\xE7\xF5es de fala ou cena."
};
function clean(value, max) {
  return value.trim().slice(0, max);
}
async function callGroq(system, user) {
  if (!ENV.groqApiKey) {
    throw new Error("groq_not_configured");
  }
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(GROQ_ENDPOINT, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${ENV.groqApiKey}`
      },
      body: JSON.stringify({
        model: MODEL,
        temperature: 0.7,
        max_tokens: 700,
        messages: [
          { role: "system", content: system },
          { role: "user", content: user }
        ]
      }),
      signal: controller.signal
    });
    if (!response.ok) {
      throw new Error(`groq_http_${response.status}`);
    }
    return await response.json();
  } finally {
    clearTimeout(timeout);
  }
}
async function generateToolContent(input) {
  const instruction = TOOL_INSTRUCTIONS[input.toolId];
  if (!instruction) {
    throw new TRPCError3({ code: "BAD_REQUEST", message: "Ferramenta n\xE3o reconhecida." });
  }
  const prompt = clean(input.prompt, 4e3);
  const context = input.context ? clean(input.context, 1e3) : "";
  if (prompt.length < 3) {
    throw new TRPCError3({ code: "BAD_REQUEST", message: "Descreva um pouco melhor o que voc\xEA precisa." });
  }
  try {
    const response = await callGroq(
      `Voc\xEA \xE9 a Prontiva AI, uma assistente brasileira pr\xE1tica, criativa e confi\xE1vel. Responda em portugu\xEAs do Brasil. N\xE3o invente dados, clientes, estat\xEDsticas ou especifica\xE7\xF5es. Seja direta e entregue algo que possa ser usado ou editado. ${instruction}`,
      `Pedido principal:
${prompt}${context ? `

Contexto adicional:
${context}` : ""}`
    );
    const content = response.choices?.[0]?.message?.content;
    const text2 = typeof content === "string" ? content.trim() : "";
    if (!text2) throw new Error("empty_groq_response");
    return { text: text2, model: MODEL };
  } catch (error) {
    console.error("[AI] generation_failed", error instanceof Error ? error.name : "unknown");
    throw new TRPCError3({
      code: "INTERNAL_SERVER_ERROR",
      message: "A gera\xE7\xE3o n\xE3o ficou dispon\xEDvel agora. Tente novamente em instantes."
    });
  }
}

// server/routers.ts
import { z as z2 } from "zod";
var appRouter = router({
  // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true
      };
    })
  }),
  tools: router({
    generate: protectedProcedure.input(z2.object({
      toolId: z2.string().min(1).max(32),
      prompt: z2.string().min(3).max(4e3),
      context: z2.string().max(1e3).optional()
    })).mutation(({ input }) => generateToolContent(input))
  })
  // TODO: add feature routers here, e.g.
  // todo: router({
  //   list: protectedProcedure.query(({ ctx }) =>
  //     db.getUserTodos(ctx.user.id)
  //   ),
  // }),
});

// server/_core/context.ts
async function createContext(opts) {
  let user = null;
  try {
    user = await sdk.authenticateRequest(opts.req);
  } catch (error) {
    user = null;
  }
  return {
    req: opts.req,
    res: opts.res,
    user
  };
}

// server/_core/api.ts
function createApiApp() {
  const app = express();
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
  app.get("/api/platform/config.js", (_req, res) => {
    res.set("Cache-Control", "no-store").type("application/javascript").send(publicPlatformScript());
  });
  registerOAuthRoutes(app);
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext
    })
  );
  return app;
}

// server/_core/vercel-handler.ts
var apiApp;
function handler(req, res) {
  apiApp ??= createApiApp();
  return apiApp(req, res);
}
export {
  handler as default
};
