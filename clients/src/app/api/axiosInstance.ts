import axios from "axios";
import {store} from "@/store/store"
import {addLogout,setToken} from "@/store/reducer"

const BASE = process.env.NEXT_PUBLIC_BACKEND_URL;
export const axiosInstance = axios.create({ baseURL: BASE, withCredentials: true });



let isRefreshing = false;
let queue: ((token: string) => void)[] = [];

// 1. REQUEST: attach the access token to every call (restored)
axiosInstance.interceptors.request.use((config) => {
 const token = store.getState().user.token;   // from wherever useUser stores it

  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// 2. RESPONSE: on 401, refresh via cookie, then retry
axiosInstance.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status !== 401 || original._retry) return Promise.reject(error);
    original._retry = true;

    if (isRefreshing) {
      return new Promise((resolve) => {
        queue.push((token) => {
          original.headers.Authorization = `Bearer ${token}`;
          resolve(axiosInstance(original));
        });
      });
    }

    isRefreshing = true;
    try {
      // no refresh token in the body: the cookie travels automatically
      const { data } = await axios.post(`${BASE}/refresh`, null, { withCredentials: true });

      store.dispatch(setToken(data.accessToken));    // update the store so getAccessToken()/useUser see it
      queue.forEach((cb) => cb(data.accessToken));
      queue = [];

      original.headers.Authorization = `Bearer ${data.accessToken}`;
      return axiosInstance(original);
    } catch (err) {
      queue = [];
      store.dispatch(addLogout());
      return Promise.reject(err);
    } finally {
      isRefreshing = false;
    }
  }
);