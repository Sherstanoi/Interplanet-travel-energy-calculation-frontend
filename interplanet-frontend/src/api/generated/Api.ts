/* eslint-disable */
/* tslint:disable */
// @ts-nocheck
/*
 * ---------------------------------------------------------------
 * ## THIS FILE WAS GENERATED VIA SWAGGER-TYPESCRIPT-API        ##
 * ##                                                           ##
 * ## AUTHOR: acacode                                           ##
 * ## SOURCE: https://github.com/acacode/swagger-typescript-api ##
 * ---------------------------------------------------------------
 */

export interface HandlerErrorResponse {
  /** @example "описание ошибки" */
  description?: string;
  /** @example "error" */
  status?: string;
}

export interface HandlerLikeRequest {
  /**
   * Указатель, чтобы значение 0 не считалось "поле не передано".
   * @example 1
   */
  like: 0 | 1;
}

export interface HandlerLikeResponse {
  /** @example 4 */
  like_count?: number;
}

export interface HandlerLoginRequest {
  /** @example "secret123" */
  password: string;
  /** @example "alice" */
  username: string;
}

export interface HandlerLoginResponse {
  /** @example "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." */
  access_token?: string;
  /**
   * секунд
   * @example 3600
   */
  expires_in?: number;
  /** @example "Bearer" */
  token_type?: string;
}

export interface HandlerPlanetPairResponse {
  creation_time?: string;
  /** @example 1 */
  creator_id?: number;
  /** @example "Окно запуска" */
  description?: string;
  /** @example 225000000 */
  distance?: number;
  forming_time?: string;
  /** @example 1 */
  id?: number;
  /**
   * только в списке
   * @example 1
   */
  is_mine?: 0 | 1;
  /** @example 3 */
  like_count?: number;
  /**
   * только в ленте
   * @example 0
   */
  liked_by_me?: 0 | 1;
  /** @example "Земля - Марс" */
  name?: string;
  /** @example 780 */
  period?: number;
  /** @example "http://localhost:9000/media/photo-3f9a.jpg?X-Amz-..." */
  photo_url?: string;
  /** @example "published" */
  status?: "draft" | "published";
  /** @example "http://localhost:9000/media/video-7c1b.mp4?X-Amz-..." */
  video_url?: string;
}

export interface HandlerPublishRequest {
  /** @example "Окно запуска Земля - Марс" */
  description: string;
  /** @example 225000000 */
  distance: number;
  /** @example 780 */
  period: number;
}

export interface HandlerRegisterRequest {
  /**
   * 72 байта - предел bcrypt
   * @maxLength 72
   * @example "secret123"
   */
  password: string;
  /**
   * @maxLength 50
   * @example "alice"
   */
  username: string;
}

export interface HandlerUserResponse {
  /** @example 1 */
  id?: number;
  /** @example "alice" */
  username?: string;
}

import type {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  HeadersDefaults,
  ResponseType,
} from "axios";
import axios from "axios";

export type QueryParamsType = Record<string | number, any>;

export interface FullRequestParams
  extends Omit<AxiosRequestConfig, "data" | "params" | "url" | "responseType"> {
  /** set parameter to `true` for call `securityWorker` for this request */
  secure?: boolean;
  /** request path */
  path: string;
  /** content type of request body */
  type?: ContentType;
  /** query params */
  query?: QueryParamsType;
  /** format of response (i.e. response.json() -> format: "json") */
  format?: ResponseType;
  /** request body */
  body?: unknown;
}

export type RequestParams = Omit<
  FullRequestParams,
  "body" | "method" | "query" | "path"
>;

export interface ApiConfig<SecurityDataType = unknown>
  extends Omit<AxiosRequestConfig, "data" | "cancelToken"> {
  securityWorker?: (
    securityData: SecurityDataType | null,
  ) => Promise<AxiosRequestConfig | void> | AxiosRequestConfig | void;
  secure?: boolean;
  format?: ResponseType;
}

export enum ContentType {
  Json = "application/json",
  JsonApi = "application/vnd.api+json",
  FormData = "multipart/form-data",
  UrlEncoded = "application/x-www-form-urlencoded",
  Text = "text/plain",
}

export class HttpClient<SecurityDataType = unknown> {
  public instance: AxiosInstance;
  private securityData: SecurityDataType | null = null;
  private securityWorker?: ApiConfig<SecurityDataType>["securityWorker"];
  private secure?: boolean;
  private format?: ResponseType;

  constructor({
    securityWorker,
    secure,
    format,
    ...axiosConfig
  }: ApiConfig<SecurityDataType> = {}) {
    this.instance = axios.create({
      ...axiosConfig,
      baseURL: axiosConfig.baseURL || "/",
    });
    this.secure = secure;
    this.format = format;
    this.securityWorker = securityWorker;
  }

  public setSecurityData = (data: SecurityDataType | null) => {
    this.securityData = data;
  };

  protected mergeRequestParams(
    params1: AxiosRequestConfig,
    params2?: AxiosRequestConfig,
  ): AxiosRequestConfig {
    const method = params1.method || (params2 && params2.method);

    return {
      ...this.instance.defaults,
      ...params1,
      ...(params2 || {}),
      headers: {
        ...((method &&
          this.instance.defaults.headers[
            method.toLowerCase() as keyof HeadersDefaults
          ]) ||
          {}),
        ...(params1.headers || {}),
        ...((params2 && params2.headers) || {}),
      },
    };
  }

  protected stringifyFormItem(formItem: unknown) {
    if (typeof formItem === "object" && formItem !== null) {
      return JSON.stringify(formItem);
    } else {
      return `${formItem}`;
    }
  }

  protected createFormData(input: Record<string, unknown>): FormData {
    if (input instanceof FormData) {
      return input;
    }
    return Object.keys(input || {}).reduce((formData, key) => {
      const property = input[key];
      const propertyContent: any[] =
        property instanceof Array ? property : [property];

      for (const formItem of propertyContent) {
        const isFileType = formItem instanceof Blob || formItem instanceof File;
        formData.append(
          key,
          isFileType ? formItem : this.stringifyFormItem(formItem),
        );
      }

      return formData;
    }, new FormData());
  }

  public request = async <T = any, _E = any>({
    secure,
    path,
    type,
    query,
    format,
    body,
    ...params
  }: FullRequestParams): Promise<AxiosResponse<T>> => {
    const secureParams =
      ((typeof secure === "boolean" ? secure : this.secure) &&
        this.securityWorker &&
        (await this.securityWorker(this.securityData))) ||
      {};
    const requestParams = this.mergeRequestParams(params, secureParams);
    const responseFormat = format || this.format || undefined;

    if (
      type === ContentType.FormData &&
      body &&
      body !== null &&
      typeof body === "object"
    ) {
      body = this.createFormData(body as Record<string, unknown>);
    }

    if (
      type === ContentType.Text &&
      body &&
      body !== null &&
      typeof body !== "string"
    ) {
      body = JSON.stringify(body);
    }

    return this.instance.request({
      ...requestParams,
      headers: {
        ...(requestParams.headers || {}),
        ...(type ? { "Content-Type": type } : {}),
      },
      params: query,
      responseType: responseFormat,
      data: body,
      url: path,
    });
  };
}

/**
 * @title Interplanet travel energy API
 * @version 1.0
 * @baseUrl /
 * @contact
 *
 * Бэкенд расчёта энергии межпланетных перелётов.
 * Без авторизации доступно только чтение (список и лента услуг). Методы создателя требуют JWT:
 * получите токен в POST /api/auth/login, нажмите Authorize и вставьте «Bearer <access_token>».
 */
export class Api<
  SecurityDataType extends unknown,
> extends HttpClient<SecurityDataType> {
  auth = {
    /**
     * @description Проверяет логин и пароль и выдаёт JWT (HS256). Токен передаётся в заголовке «Authorization: Bearer <токен>». В Swagger: нажмите Authorize и вставьте «Bearer <access_token>».
     *
     * @tags Пользователи
     * @name AuthLoginCreate
     * @summary Аутентификация
     * @request POST:/api/auth/login
     */
    authLoginCreate: (body: HandlerLoginRequest, params: RequestParams = {}) =>
      this.request<HandlerLoginResponse, HandlerErrorResponse>({
        path: `/api/auth/login`,
        method: "POST",
        body: body,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * @description Добавляет текущий токен в blacklist (Redis) до конца срока его действия: после этого любой запрос с этим токеном получает 401.
     *
     * @tags Пользователи
     * @name AuthLogoutCreate
     * @summary Деавторизация
     * @request POST:/api/auth/logout
     * @secure
     */
    authLogoutCreate: (params: RequestParams = {}) =>
      this.request<void, HandlerErrorResponse>({
        path: `/api/auth/logout`,
        method: "POST",
        secure: true,
        ...params,
      }),
  };
  planetPairs = {
    /**
     * @description Возвращает опубликованные карточки с фильтрацией и сортировкой.
     *
     * @tags Услуги: чтение
     * @name ListPlanetPairs
     * @summary Список опубликованных услуг
     * @request GET:/api/planet-pairs
     * @secure
     */
    listPlanetPairs: (
      query?: {
        /** Минимальное расстояние */
        range_min?: number;
        /** Максимальное расстояние */
        range_max?: number;
        /** Поиск по названию */
        name?: string;
        /** Дата публикации от YYYY-MM-DD */
        date_from?: string;
        /** Поле сортировки */
        sort_by?: "date" | "name" | "distance";
        /** Направление сортировки */
        sort_order?: "asc" | "desc";
      },
      params: RequestParams = {},
    ) =>
      this.request<HandlerPlanetPairResponse[], HandlerErrorResponse>({
        path: `/api/planet-pairs`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description multipart/form-data: задаются только name, photo и video. Остальные поля заполняются при публикации (PUT). Файлы сохраняются в MinIO под сгенерированными латинскими именами, имена записываются в БД. Создатель услуги заполняется автоматически из токена; id, статус и даты клиентом не задаются. У пользователя может быть не более одного черновика.
     *
     * @tags Услуги: создатель
     * @name CreatePlanetPair
     * @summary Создать услугу (черновик)
     * @request POST:/api/planet-pairs
     * @secure
     */
    createPlanetPair: (
      data: {
        /** Название */
        name: string;
        /**
         * Изображение (jpg, png, gif, webp; до 5 МБ)
         * @format binary
         */
        photo?: File;
        /**
         * Короткое видео (mp4, webm; до 50 МБ)
         * @format binary
         */
        video?: File;
      },
      params: RequestParams = {},
    ) =>
      this.request<HandlerPlanetPairResponse, HandlerErrorResponse>({
        path: `/api/planet-pairs`,
        method: "POST",
        body: data,
        secure: true,
        type: ContentType.FormData,
        format: "json",
        ...params,
      }),

    /**
     * @description Возвращает черновик пользователя из токена (не более одного), id не указывается. Только для авторизованных.
     *
     * @tags Услуги: создатель
     * @name GetPlanetPairDraft
     * @summary Черновик текущего пользователя
     * @request GET:/api/planet-pairs/draft
     * @secure
     */
    getPlanetPairDraft: (params: RequestParams = {}) =>
      this.request<HandlerPlanetPairResponse, HandlerErrorResponse>({
        path: `/api/planet-pairs/draft`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description Без параметров возвращает массив всех опубликованных услуг по возрастанию id. С next=true возвращает ОДНУ услугу (объект, а не массив), следующую за услугой с id; после последней возвращается первая, без id возвращается первая. Доступна без авторизации. В элементах есть liked_by_me: 1, если текущий пользователь (по токену) лайкнул услугу, для гостя всегда 0.
     *
     * @tags Услуги: чтение
     * @name FeedPlanetPairs
     * @summary Лента опубликованных услуг
     * @request GET:/api/planet-pairs/feed
     * @secure
     */
    feedPlanetPairs: (
      query?: {
        /** true - вернуть одну услугу, следующую за id */
        next?: boolean;
        /**
         * id текущей услуги (используется вместе с next=true)
         * @min 0
         */
        id?: number;
      },
      params: RequestParams = {},
    ) =>
      this.request<HandlerPlanetPairResponse[], HandlerErrorResponse>({
        path: `/api/planet-pairs/feed`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description Мягкое удаление (статус deleted, запись остаётся в БД). Только услуги текущего пользователя.
     *
     * @tags Услуги: создатель
     * @name DeletePlanetPair
     * @summary Удалить услугу
     * @request DELETE:/api/planet-pairs/{id}
     * @secure
     */
    deletePlanetPair: (id: number, params: RequestParams = {}) =>
      this.request<void, HandlerErrorResponse>({
        path: `/api/planet-pairs/${id}`,
        method: "DELETE",
        secure: true,
        ...params,
      }),

    /**
     * @description like = 1 ставит лайк от текущего пользователя, like = 0 отменяет. Повторный лайк не создаёт дубликат. Лайкать можно только опубликованные услуги.
     *
     * @tags Услуги: создатель
     * @name LikePlanetPair
     * @summary Поставить или снять лайк
     * @request POST:/api/planet-pairs/{id}/like
     * @secure
     */
    likePlanetPair: (
      id: number,
      body: HandlerLikeRequest,
      params: RequestParams = {},
    ) =>
      this.request<HandlerLikeResponse, HandlerErrorResponse>({
        path: `/api/planet-pairs/${id}/like`,
        method: "POST",
        body: body,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * @description Заполняет остальные поля (description, distance, period) и меняет статус draft -> published. Только создатель услуги; вернуть услугу в черновик нельзя.
     *
     * @tags Услуги: создатель
     * @name PublishPlanetPair
     * @summary Опубликовать услугу
     * @request PUT:/api/planet-pairs/{id}/publish
     * @secure
     */
    publishPlanetPair: (
      id: number,
      body: HandlerPublishRequest,
      params: RequestParams = {},
    ) =>
      this.request<HandlerPlanetPairResponse, HandlerErrorResponse>({
        path: `/api/planet-pairs/${id}/publish`,
        method: "PUT",
        body: body,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),
  };
  users = {
    /**
     * @description Создаёт пользователя. Пароль сохраняется только в виде bcrypt-хеша. Токен при регистрации не выдаётся: после неё нужно вызвать /api/auth/login.
     *
     * @tags Пользователи
     * @name UsersCreate
     * @summary Регистрация
     * @request POST:/api/users
     */
    usersCreate: (body: HandlerRegisterRequest, params: RequestParams = {}) =>
      this.request<HandlerUserResponse, HandlerErrorResponse>({
        path: `/api/users`,
        method: "POST",
        body: body,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),
  };
}
