import {MockIdentityApi} from "./mocks/identityApi.mock";
import type {IdentityApi} from "./types";

export const identityApi: IdentityApi = new MockIdentityApi();

export type {IdentityApi, LoginInput, Session} from "./types";
export {ApiError} from "./types";
