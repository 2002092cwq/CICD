import { createRouter, createWebHistory } from "vue-router";
import Layout from "@/Layout/index.vue";
const routes = [
{
path: "/",
redirect: "/login",
},
{
path: "/login",
meta: {
title: "登录",
},
component: () => import("@/views/login/index.vue"),
},
{
path: "/home",
component: Layout,
meta: {
title: "首页",
isNav: true,
noChildren: true,
},
children: [
{
path: "census",
meta: {
title: "首页",
},
component: () => import("@/views/home/index.vue"),
},
],
},
];

const router = createRouter({
history: createWebHistory(),
routes,
});

export default router;
