import axios from "axios";
import { ElMessage, ElLoading } from "element-plus";
import router from "@/router/index";
import { useUserStore } from "@/store/index";
const { userInfo } = useUserStore();

export const BASE_URL = window.UL_CONFIG.BASEURL;
const service = axios.create({
  baseURL: BASE_URL,
  withCredentials: false,
  timeout: 40 * 1000, // request timeout
});
// 定义全局变量 loadingInstance
let loadingInstance = null;
// 请求拦截器
service.interceptors.request.use(
  (config) => {
    // loadingInstance = ElLoading.service({
    //   fullscreen: true,
    //   text: "信息获取中",
    // });
    const token = userInfo.value.token;
    if (token) {
      config.headers["Token"] = token; // 让每个请求携带token-- ['X-Token']为自定义key 请根据实际情况自行修改
    }
    return config;
  },
  (error) => {
    loadingInstance.close();
    console.log(error); // for debug
    Promise.reject(error);
  }
);
//响应拦截器
service.interceptors.response.use(
  (response) => {
    if (!response.config.headers.Token) {
      ElMessage({
        message: "登录超时，请重新登录",
        type: "error",
      });
      setTimeout(() => {
        router.push({
          path: "/login",
        });
      }, 1000);
    }

    if (loadingInstance) {
      loadingInstance.close();
    }
    if (response.status == 200) {
      return response.data;
    } else {
      console.log("出错:", response.data.msg);
      // return Promise.reject(response.data.msg); //对响应错误做点什么
    }
  },

  (error) => {
    // return Promise.reject(error.response.data.message); // 确保错误被正确抛出
  }
);

export default service;
