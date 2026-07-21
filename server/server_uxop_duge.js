const CASE_NAME = '优信开放平台-嘟哥前台专用'
const CASE_VERSION = '1.0'
const path = require('path');            // 导入path包 用于拼接路径
const Koa = require('koa')
const _ = require('lodash')
const moment = require('moment')
const fs = require('fs')
// const rp = require('request-promise')

const cors = require('koa2-cors')
const KoaStatic = require('koa-static')
const Router = require('koa-router')
const KoaBody = require('koa-body')

// const send = require('koa-send')
// const { Op, Sequelize, DataTypes } = require('sequelize')
// const { rbody, info_to_token, ctx_to_id } = require('./utils/util.js')    //工具函数
// const { user_model, score_model } = require('./models.js')
// const { auth, hadAdminPermission } = require('./middleware.js')
/* const {
  userEditError,
  userEditforbid
} = require('./error.js') */

// const { URL_ROOT } = require('./config.js')
// const infoFromWX = require('./utils/getAuthFromWX.js')
// const { token2obj, obj2token } = require('./utils/token.js')
// const { token2info } = require('./middleware/my.middleware');
// const { getMaxListeners } = require('process');

const get_page_with_size = (list, page = 1, size = 10) => {  
  const start = (page - 1) * size;  
  const end = start + size;  
  return _.chunk(list, size)[page - 1];  
};


const APP_PORT = 53000
const app = new Koa()

const rbody = {
  succ: (result = {}) => {
    return {
      "code": 200,
      "msg": "请求成功",
      "data": result
    }
  },
  fail: (msg = "请求失败") => {
    return {
      "code": 500,
      "msg": msg,
      "data": {}
    }
  }
}


app.use(cors()) //解决跨域
app.use(KoaStatic(path.join(__dirname, '/static'),  // 开放的文件夹 __dirname为当前运行文件的目录  目前看来 只能开放文件夹 无法开放单独一个文件
  {
    index: 'index.html',       // 默认为true  访问的文件为index.html  可以修改为别的文件名或者false
    hidden: false,      // 是否同意传输隐藏文件
    defer: true,		   // 如果为true，则在返回next()之后进行服务，从而允许后续中间件先进行响应
  }
))

console.log(`--${APP_PORT}--${CASE_NAME}--后端服务${CASE_VERSION}`)

// 上传选项
app.use(
  KoaBody({
    multipart: true,
    // jsonLimit: '5mb',
    formidable: {
      uploadDir: path.join(__dirname, './static/upload'),
      keepExtensions: true,
      maxFileSize: 1024 * 1024 * 2000,
      onFileBegin: (name, file) => {
        const dir = path.join(__dirname,`static/upload/`);
        console.log('🚀 ### dir:', dir)
        // 自定义文件名
        file.path = dir + file.name;
        console.log('🚀 ### 2222:', file.path)
      }
    }
  })
)

const router_api = new Router({ prefix: '/api/v1' })
app.use(router_api.routes())



app.on("error", (err, ctx) => {
  console.log("🚀 来自error总处理", err)
  return ctx.body = err
})
app.listen(APP_PORT, () => { })

router_api.post('/upload', async (ctx) => {
  console.log('🚀 ### ctx:', ctx)
  const { file } = ctx.request.files
  console.log('##1##',file.name)
  console.log('##2##',file.path)
  /*const formData = ctx.request.body
   let arr = []
  // 单个文件上传和多个，得到的file结构是不同的，统一转为数组
  if (!_.isArray(file)) {
    arr.push(file)
  } else {
    arr = [...arr, ...file]
  }
  let arr2 = _.map(arr, item => {
    let file_path = `/upload/${path.basename(item.path)}`
    return file_path
  }) */

  // 返回原文件名，上传后生成的新文件名
  return ctx.body = rbody.succ({ name: `/upload/${file.name}` })
})

router_api.post('/upload_chunks', async (ctx) => {
  const formData = ctx.request.body
  const { file } = ctx.request.files
  // console.log('🚀 ### file:', formData)
  let newFileName = `${formData.base}___${formData.id}`
  console.log('🚀 ### newFileName:', newFileName)
  const newFilePath = path.join(path.dirname(file.path), newFileName);
  fs.renameSync(file.path, newFilePath);
  return ctx.body = rbody.succ({ id: formData.id })
})

// 验证码
router_api.post('/vcode', async (ctx, next) => {
  const file = ctx.request.files;
  console.log('🚀 ### file:', file)

  // 这里可以处理文件，例如将文件保存到数据库或磁盘中
  // 这里只是示例，将文件名返回给前端
  const fileId = file.name;

  // 获取前端传来的ID号
  const id = ctx.request.body.id;

  // 在实际应用中，你可以将文件名和ID保存到数据库，并返回适当的响应

  ctx.body = {
    // fileId,
    // id,
    message: 'File uploaded and ID received successfully'
  };
})

// 产品服务统计
router_api.get('/app_service/statistics', async (ctx, next) => {
  const { phone } = ctx.request.body

  return ctx.body = rbody.succ(
    [
      { tit: "云计算", active: true },
      { tit: "一带一路", active: false },
      { tit: "算法", active: true },
      { tit: "架构", active: false },
      { tit: "前端", active: true },
      { tit: "数据", active: true },
    ]
  )
})

// 登录
const USER0 = {
  "id": 11,
  "token": 1234567,
  "email": "123@qq.com",
  "password": "string",
  "role": "宇宙管理员",
  "smsCode": "string",
  "name": "朱大师", //姓名
  "phone": null,
  "nickname": "", //昵称
}
router_api.post('/dev_user/in', async (ctx, next) => {
  const { phone, password, emsCode } = ctx.request.body
  let info = _.assign(USER0, { phone })
  // 延迟3秒再return ctx.body = rbody.succ(info)
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      resolve(ctx.body = rbody.succ(info))
    }, 500)
  })
})

router_api.post('/dev_user/info_change', async (ctx, next) => {
  // const { phone, password, emsCode } = ctx.request.body
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      resolve(ctx.body = rbody.succ())
    }, 500)
  })
})

router_api.post('/dev_user/security_change', async (ctx, next) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      resolve(ctx.body = rbody.succ())
    }, 500)
  })
})

// 注册
router_api.post('/dev_user', async (ctx, next) => {
  const { phone, password, emsCode } = ctx.request.body
  let info = _.assign(USER0, { phone })
  // 延迟3秒再return ctx.body = rbody.succ(info)
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      resolve(ctx.body = rbody.succ(info))
    }, 500)
  })
})

// 申请试用
router_api.post('/trail', async (ctx, next) => {
  // const { id } = ctx.request.body
  // console.log('$$222$$',ctx.request.body)
  // let info = _.assign(USER0, { phone })
  // 延迟3秒再return ctx.body = rbody.succ(info)
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      resolve(ctx.body = rbody.succ("yes"))
      // resolve(ctx.body= rbody.fail("不允许"))
    }, 500)
  })
})

// 验证码
router_api.post('/smsCode', async (ctx, next) => {
  const { phone } = ctx.request.body
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      resolve(ctx.body = rbody.succ({
        code: _.random(100000, 999999)
      }))
    }, 1000)
  })
})

const art_obj = {
  111: {
    html: "<p>这是111的文档</p>",
    md: `
    # 标题  111
    ## 副标题  
      
    这是一个段落。  
      
    * 列表项1  
    * 列表项2  
    * 列表项3  
      
    > 这是一个引用。  
    > 这是引用的第二行。  
      
    1. 这是有序列表的第一个项目。  
    2. 这是有序列表的第二个项目。  
    3. 这是有序列表的第三个项目。  
      
    - 无序列表的第一个项目。  
    - 无序列表的第二个项目。  
    - 无序列表的第三个项目。
    `
  }
  ,
  112: {
    html: "<p>html这是112的文档</p>",
    md: ``
  },
  113: {
    html: "",
    md: `
    # markdown 标题  113
    `
  },
}
// 文档详情
router_api.get('/docu/:id', async (ctx, next) => {
  const { id } = ctx.request.params
  console.log('🚀 ### 文档详情id:', id)

  return ctx.body = rbody.succ(
    art_obj[id]
  )
})

// 商务咨询
router_api.post('/consult', async (ctx, next) => {
  // const { id } = ctx.request.params
  // console.log('🚀 ### 文档详情id:', id)

  return ctx.body = rbody.succ(
    "success"
  )
})

// 消息
const msg_list = [
  {
    id: "1",
    title: "开具合同的方式？",
    status: "未处理",
    content: "尊敬的用户：您申请的【短语音听写-套餐一】提额申请已通过。尊敬的用户：您申请的【短语音听写-套餐一】提额申请已通过。尊敬的用户：您申请的【短语音听写-套餐一】提额申请已通过。尊敬的用户：您申请的【短语音听写-套餐一】提额申请已通过。",
    time: "2020-01-01 12:00:00"
  }, {
    id: "2",
    title: "其它问题",
    status: "已处理",
    content: "尊敬的用户：您申请的【短语音听写-套餐一】提额申请已通过。",
    time: "2020-01-01 12:00:00"
  }, {
    id: "3",
    title: "开具合同的方式？",
    status: "未处理",
    content: "尊敬的用户：您申请的【短语音听写-套餐一】提额申请已通过。",
    time: "2020-01-01 12:00:00"
  },
  {
    id: "4",
    title: "其它问题",
    status: "已处理",
    content: "尊敬的用户：您申请的【短语音听写-套餐一】提额申请已通过。",
    time: "2020-01-01 12:00:00"
  }, {
    id: "5",
    title: "开具合同的方式？",
    status: "未处理",
    content: "尊敬的用户：您申请的【短语音听写-套餐一】提额申请已通过，服务量已发放至个人账户中，您可以在“我的应用-我的服务”查看明细。",
    time: "2020-01-01 12:00:00"
  }, {
    id: "6",
    title: "开具合同的方式？",
    status: "未处理",
    content: "尊敬的用户：您申请的【短语音听写-套餐一】提额申请已通过。",
    time: "2020-01-01 12:00:00"
  }, {
    id: "7",
    title: "其它问题",
    status: "已处理",
    content: "尊敬的用户：您申请的【短语音听写-套餐一】提额申请已通过。",
    time: "2020-01-01 12:00:00"
  }, {
    id: "8",
    title: "开具合同的方式？",
    status: "未处理",
    content: "尊敬的用户：您申请的【短语音听写-套餐一】提额申请已通过。",
    time: "2020-01-01 12:00:00"
  },
  {
    id: "9",
    title: "其它问题",
    status: "已处理",
    content: "尊敬的用户：您申请的【短语音听写-套餐一】提额申请已通过。",
    time: "2020-01-01 12:00:00"
  }, {
    id: "10",
    title: "开具合同的方式？",
    status: "未处理",
    content: "尊敬的用户：您申请的【短语音听写-套餐一】提额申请已通过，服务量已发放至个人账户中，您可以在“我的应用-我的服务”查看明细。",
    time: "2020-01-01 12:00:00"
  },
  {
    id: "11",
    title: "开具合同的方式？",
    status: "未处理",
    content: "尊敬的用户：您申请的【短语音听写-套餐一】提额申请已通过。",
    time: "2020-01-01 12:00:00"
  }, {
    id: "12",
    title: "其它问题",
    status: "已处理",
    content: "尊敬的用户：您申请的【短语音听写-套餐一】提额申请已通过。",
    time: "2020-01-01 12:00:00"
  },
]
router_api.get('/msgs', async (ctx, next) => {
  const { page,size, para1 } = ctx.request.query
  return ctx.body = rbody.succ(
    {
      total: msg_list.length,
      list: get_page_with_size(msg_list,page,size)
    }
  )

})

router_api.delete('/msgs', async (ctx, next) => {
  const { ids } = ctx.request.query
  return ctx.body = rbody.succ("yes")
})

// 测试延迟
router_api.get('/delay', async (ctx, next) => {
  const { second } = ctx.request.query
  //second字符变数字
  console.log('🚀 ### second:', second)
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      // return ctx.body = rbody.succ("延迟了"+second+"秒")
      resolve(ctx.body = rbody.succ("延迟了" + second + "秒"))
    }, parseInt(second) * 1000)
  })
})

// 工单
const work_order_list = [
  {
    id: "1",
    title: "111开具合同的方式？",
    status: "未处理",
    content: "尊敬的用户：您申请的【短语音听写-套餐一】提额申请已通过。尊敬的用户：您申请的【短语音听写-套餐一】提额申请已通过。尊敬的用户：您申请的【短语音听写-套餐一】提额申请已通过。尊敬的用户：您申请的【短语音听写-套餐一】提额申请已通过。",
    time: "2020-01-01 12:00:00"
  }, {
    id: "2",
    title: "222其它问题",
    status: "已处理",
    content: "尊敬的用户：您申请的【短语音听写-套餐一】提额申请已通过。",
    time: "2020-01-01 12:00:00"
  }, {
    id: "3",
    title: "开具合同的方式？",
    status: "未处理",
    content: "尊敬的用户：您申请的【短语音听写-套餐一】提额申请已通过。",
    time: "2020-01-01 12:00:00"
  },
  {
    id: "4",
    title: "其它问题",
    status: "已处理",
    content: "尊敬的用户：您申请的【短语音听写-套餐一】提额申请已通过。",
    time: "2020-01-01 12:00:00"
  }, {
    id: "5",
    title: "开具合同的方式？",
    status: "未处理",
    content: "尊敬的用户：您申请的【短语音听写-套餐一】提额申请已通过，服务量已发放至个人账户中，您可以在“我的应用-我的服务”查看明细。",
    time: "2020-01-01 12:00:00"
  }, {
    id: "6",
    title: "开具合同的方式？",
    status: "未处理",
    content: "尊敬的用户：您申请的【短语音听写-套餐一】提额申请已通过。",
    time: "2020-01-01 12:00:00"
  }, {
    id: "7",
    title: "其它问题",
    status: "已处理",
    content: "尊敬的用户：您申请的【短语音听写-套餐一】提额申请已通过。",
    time: "2020-01-01 12:00:00"
  }, {
    id: "8",
    title: "开具合同的方式？",
    status: "未处理",
    content: "尊敬的用户：您申请的【短语音听写-套餐一】提额申请已通过。",
    time: "2020-01-01 12:00:00"
  },
  {
    id: "9",
    title: "其它问题",
    status: "已处理",
    content: "尊敬的用户：您申请的【短语音听写-套餐一】提额申请已通过。",
    time: "2020-01-01 12:00:00"
  }, {
    id: "10",
    title: "开具合同的方式？",
    status: "未处理",
    content: "尊敬的用户：您申请的【短语音听写-套餐一】提额申请已通过，服务量已发放至个人账户中，您可以在“我的应用-我的服务”查看明细。",
    time: "2020-01-01 12:00:00"
  },
  {
    id: "11",
    title: "开具合同的方式？",
    status: "未处理",
    content: "尊敬的用户：您申请的【短语音听写-套餐一】提额申请已通过。",
    time: "2020-01-01 12:00:00"
  }, {
    id: "12",
    title: "其它问题",
    status: "已处理",
    content: "尊敬的用户：您申请的【短语音听写-套餐一】提额申请已通过。",
    time: "2020-01-01 12:00:00"
  },
]

router_api.get('/work_order', async (ctx, next) => {
  const { page,size } = ctx.request.query
  return ctx.body = rbody.succ(
    {
      total: work_order_list.length,
      list: get_page_with_size(work_order_list,page,size)
    }
  )
})


const work_order_detail = {
  step: _.random(2, 2),   //1/2/3代表已创建、进行中、已完成（关闭）
  id: _.random(99999, 999999),
  status: "处理中",
  type: 4,
  is_closed: true,
  history: [
    {
      role: "我",
      time: "2021-01-01 12:12:12",
      title: "语音转写服务调用，转写文字乱码",
      desc: "转写出来的文字乱码。",
      files: "https://www.baidu.com/1.jpg",
    },
    {
      role: "客服",
      time: "2021-01-01 12:12:12",
      title:
        "很高兴为您服务！ 根据您的问题，建议您重启采集器，操作步骤：XXX/XXXX/XXX/启动",
    },{
      role: "我",
      time: "2021-01-01 12:12:12",
      title: "22语音转写服务调用，转写文字乱码",
      desc: "转写出来的文字乱码。",
      files: "https://www.baidu.com/1.jpg",
    },
    {
      role: "客服",
      time: "2021-01-01 12:12:12",
      title:
        "33很高兴为您服务！ 根据您的问题，建议您重启采集器，操作步骤：XXX/XXXX/XXX/启动",
    },
  ],
}
router_api.get('/work_order/:id', async (ctx, next) => {
  const { id } = ctx.request.params
  return ctx.body = rbody.succ(work_order_detail)
})

// 关闭工单
router_api.put('/work_order/:id', async (ctx, next) => {
  const { id } = ctx.request.params
  const { close } = ctx.request.body
  console.log(id+'关闭成功')
  return ctx.body = rbody.succ(id+close?"关闭成功":"关闭不成功")
})

router_api.delete('/work_order/:id', async (ctx, next) => {
  const { id } = ctx.request.params
  return ctx.body = rbody.succ(`${id}删除成功`)
})

// 新建工单
router_api.post('/work_order', async (ctx, next) => {
  const form = ctx.request.body
  const { id } = ctx.request.query
  if (id) {
    console.log('##回复工单:',id)
    return ctx.body = rbody.succ("回复完成")
  } else {
    return ctx.body = rbody.succ("新建完成")
  }
})

// 修改 手机号
router_api.post('/change_phone', async (ctx, next) => {
    return ctx.body = rbody.succ()
})

// 修改email
router_api.post('/change_email', async (ctx, next) => {
    return ctx.body = rbody.succ()
})

// 修改password
router_api.post('/change_password', async (ctx, next) => {
    return ctx.body = rbody.succ()
})

// 我的服务
const my_service_list = [
  { id: 1, title: "短语音听写", count_today: 126560, count_left: 560, concurrent:2, count_total: 2126614 },
  { id: 2, title: "在线语音听写", count_today: 0, count_left: 1212560, concurrent:0, count_total: 0 },
  { id: 3, title: "离线语音转写", count_today: 126560, count_left: 560, concurrent:2, count_total: 2126614 },
  { id: 4, title: "离线语音极速转写", count_today: 126560, count_left: 560, concurrent:2, count_total: 2126614 },
  { id: 5, title: "在线语音听写", count_today: 0, count_left: 1212560, concurrent:0, count_total: 0 },
  { id: 6, title: "离线语音转写", count_today: 126560, count_left: 560, concurrent:2, count_total: 2126614 },
  { id: 7, title: "离线语音极速转写", count_today: 126560, count_left: 560, concurrent:2, count_total: 2126614 }
]

router_api.get('/my_service', async (ctx, next) => {
  const { page,size } = ctx.request.query
  return ctx.body = rbody.succ(
    {
      total: my_service_list.length,
      list: get_page_with_size(my_service_list,page,size)
    }
  )
})

// 我的应用
const my_app_list = [
  {
    id: "1",
    title: "我的应用名称-01",
    desc:"特别的应用",
    type:1,
    app_id: "bs152DS2c0d",
    time: "2020-01-01 12:00:00",
    update_time: "2020-01-01 12:00:00"
  }, {
    id: "2",
    title: "我的应用名称-02",
    desc:"",
    type:2,
    app_id: "bs152DS2c0d",
    time: "2020-01-01 12:00:00",
    update_time: "2020-01-01 12:00:00"
  }, {
    id: "3",
    title: "我的应用名称-03",
    desc:"",
    type:3,
    app_id: "bs152DS2c0d",
    time: "2020-01-01 12:00:00",
    update_time: "2020-01-01 12:00:00"
  }, 
]

router_api.get('/my_app', async (ctx, next) => {
  const { page,size } = ctx.request.query
  return ctx.body = rbody.succ(
    {
      total: my_app_list.length,
      list: get_page_with_size(my_app_list,page,size)
    }
  )
})

router_api.put('/my_app/:id', async (ctx, next) => {
  return ctx.body = rbody.succ()
})

router_api.post('/my_app', async (ctx, next) => {
  return ctx.body = rbody.succ()
})