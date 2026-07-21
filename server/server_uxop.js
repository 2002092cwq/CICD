const CASE_NAME = '优信开放平台'
const CASE_VERSION = '1.0'
const path = require('path') // 导入path包 用于拼接路径
const Koa = require('koa')
const _ = require('lodash')
const moment = require('moment')
const fs = require('fs')
// const rp = require('request-promise')

const cors = require('koa2-cors')
const KoaStatic = require('koa-static')
const Router = require('koa-router')
const KoaBody = require('koa-body')
const { log } = require('console')

const jwt = require('jsonwebtoken')
const secretKey = 'your_secret_key' // 可以使用环境变量，如 process.env.JWT_SECRET
const expiresIn = '1h' // Token有效期，可以根据需求调整
// const { default: router } = require('@/router')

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
const APP_PORT = 53000
const app = new Koa()

const rbody = {
  succ: (result = {}) => {
    return {
      code: 200,
      msg: '请求成功',
      data: result
      // md_file: true
    }
  },
  fail: (msg = {}, code = '') => {
    return {
      code: 500,
      msg: msg,
      data: {}
    }
  }
}

app.use(cors()) //解决跨域
app.use(
  KoaStatic(
    path.join(__dirname, '/static'), // 开放的文件夹 __dirname为当前运行文件的目录  目前看来 只能开放文件夹 无法开放单独一个文件
    {
      index: 'index.html', // 默认为true  访问的文件为index.html  可以修改为别的文件名或者false
      hidden: false, // 是否同意传输隐藏文件
      defer: true // 如果为true，则在返回next()之后进行服务，从而允许后续中间件先进行响应
    }
  )
)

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
        // console.log('🚀 ### 自定义文件名1:', name)
        // console.log('🚀 ### 自定义文件名2:', file)
        // 自定义文件名
        // file.path = './uploads/' + yourCustomFileNameGenerator() + path.extname(file.name);
      }
    }
  })
)

const router_api = new Router({ prefix: '/api/v1' })
app.use(router_api.routes())

app.on('error', (err, ctx) => {
  console.log('🚀 来自error总处理', err)
  return (ctx.body = err)
})
app.listen(APP_PORT, () => {})

router_api.post('/upload', async (ctx) => {
  const { file } = ctx.request.files
  const formData = ctx.request.body
  console.log('🚀 ### formData:', formData)
  console.log('🚀 ### file:', file.name)
  let arr = []
  // 单个文件上传和多个，得到的file结构是不同的，统一转为数组
  if (!_.isArray(file)) {
    arr.push(file)
  } else {
    arr = [...arr, ...file]
  }
  let arr2 = _.map(arr, (item) => {
    let file_path = `/upload/${path.basename(item.path)}`
    return file_path
  })

  // 返回原文件名，上传后生成的新文件名
  return (ctx.body = rbody.succ({ name: file.name, other: formData.other }))
})

router_api.post('/upload_chunks', async (ctx) => {
  const formData = ctx.request.body
  const { file } = ctx.request.files
  // console.log('🚀 ### file:', formData)
  let newFileName = `${formData.base}___${formData.id}`
  console.log('🚀 ### newFileName:', newFileName)
  const newFilePath = path.join(path.dirname(file.path), newFileName)
  fs.renameSync(file.path, newFilePath)
  return (ctx.body = rbody.succ({ id: formData.id }))
})

// 验证码
router_api.post('/vcode', async (ctx, next) => {
  const file = ctx.request.files
  console.log('🚀 ### file:', file)

  // 这里可以处理文件，例如将文件保存到数据库或磁盘中
  // 这里只是示例，将文件名返回给前端
  const fileId = file.name

  // 获取前端传来的ID号
  const id = ctx.request.body.id

  // 在实际应用中，你可以将文件名和ID保存到数据库，并返回适当的响应

  ctx.body = {
    // fileId,
    // id,
    message: 'File uploaded and ID received successfully'
  }
})

// 产品服务统计
router_api.get('/app_service/statistics', async (ctx, next) => {
  const { phone } = ctx.request.body

  return (ctx.body = rbody.succ([
    { tit: '云计算', active: true },
    { tit: '一带一路', active: false },
    { tit: '算法', active: true },
    { tit: '架构', active: false },
    { tit: '前端', active: true },
    { tit: '数据', active: true }
  ]))
})

// 登录
const USER0 = {
  id: 11,
  token: 1234567,
  email: '123@qq.com',
  password: 'string',
  role: '宇宙管理员',
  smsCode: 'string',
  userName: '指环王'
}
router_api.post('/dev_user/in', async (ctx, next) => {
  const { phone, password, emsCode } = ctx.request.body
  let info = _.assign(USER0, { phone })
  // 延迟3秒再return ctx.body = rbody.succ(info)
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      resolve((ctx.body = rbody.succ(info)))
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
      resolve((ctx.body = rbody.succ(info)))
    }, 500)
  })
})

// 申请试用
router_api.post('/trail', async (ctx, next) => {
  // const { phone, password,emsCode } = ctx.request.body
  console.log('$$222$$', ctx.request.body)
  // let info = _.assign(USER0, { phone })
  // 延迟3秒再return ctx.body = rbody.succ(info)
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      resolve((ctx.body = rbody.succ('success')))
    }, 500)
  })
})

// 验证码
router_api.post('/smsCode', async (ctx, next) => {
  const { phone } = ctx.request.body
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      resolve(
        (ctx.body = rbody.succ({
          code: _.random(100000, 999999)
        }))
      )
    }, 2000)
  })
})

const art_obj = {
  111: {
    html: '<p>这是111的文档</p>',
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
  },
  112: {
    html: '<p>html这是112的文档</p>',
    md: ``
  },
  113: {
    html: '',
    md: `
    # markdown 标题  113
    `
  }
}
// 文档详情
router_api.get('/docu/:id', async (ctx, next) => {
  const { id } = ctx.request.params
  console.log('🚀 ### 文档详情id:', id)

  return (ctx.body = rbody.succ(art_obj[id]))
})

const Table = [
  {
    id: '11',
    username: '22222@qq.com',
    name: '李四',
    phone: '78945613',
    password: '123456',
    status: 1
    // role: "全部权限角色"
  },
  {
    id: '22',
    username: '21111@qq.com',
    name: '王五',
    phone: '123456789',
    password: '987654',
    status: 1
    // role: "全部权限角色"
  }
]

// 分页
const getPageWithLimit = (table, page, limit) => {
  const startIndex = (page - 1) * limit // 开始索引
  const endIndex = page * limit // 结束索引
  return table.slice(startIndex, endIndex)
}
// 添加查询函数
const filterByUsername = (table, username, name) => {
  // if (!username && !name) return table // 如果没有查询条件，返回全部数据
  return table.filter((item) => {
    // 使用 filter 方法筛选符合条件的数据
    // item.username.includes(username) && item.name.includes(name)
    const usernameMatch = username ? item.username.includes(username) : true // 如果 username 为空，则匹配所有数据
    const nameMatch = name ? item.name.includes(name) : true // 如果 name 为空，则匹配所有数据
    return usernameMatch && nameMatch // 返回符合条件的数据
  })
}

// ?page=${Table.pages}&limit=${Table.size}
router_api.get('/user/list', async (ctx) => {
  const { page, limit, username, name } = ctx.request.query // 获取 query 参数
  const token = ctx.headers['token'] // 假设 token 在请求头中
  if (!token) {
    ctx.status = 401 // 未授权状态码
    ctx.body = rbody.fail()
  } else {
    let filteredTable = filterByUsername(Table, username, name) // 根据查询条件筛选数据
    ctx.body = rbody.succ({
      total: filteredTable.length,
      // list: get_page_with_size(Table, page, size),
      list: getPageWithLimit(filteredTable, parseInt(page), parseInt(limit)),
      page: parseInt(page),
      limit: parseInt(limit)
    })
  }
  // try {
  //   ctx.body = rbody.succ({
  //     total: Table.length,
  //     list: get_page_with_size(Table, page, size)
  //     // token: token
  //   })
  // } catch (error) {}
})
// let filteredData = Table.records;

const upload_table = [
  {
    modified: 1761225852,
    name: 'tinfo',
    size: 17704,
    url: 'http://192.168.0.201:57202/v1/tools/download?name=tinfo'
  }
]

// 工具下载列表
router_api.get('/tools/list', async (ctx) => {
  const token = ctx.headers['token'] // 假设 token 在请求头中
  if (!token) {
    ctx.status = 401 // 未授权状态码
    ctx.body = rbody.fail()
  } else {
    ctx.body = rbody.succ({
      total: upload_table.length,
      list: upload_table
    })
  }
})

// 工具下载
router_api.get('/tools/download', async (ctx) => {
  const { name } = ctx.request.query

  console.log('收到下载请求:', name)

  // 假数据路径（伪造文件）
  const filePath = path.resolve('./img/test.txt')

  // 检查文件是否存在
  if (fs.existsSync(filePath)) {
    ctx.set(
      'Content-Disposition',
      `attachment; filename=${encodeURIComponent(name)}`
    )
    ctx.body = fs.createReadStream(filePath)
  } else {
    ctx.status = 404
    ctx.body = { msg: '文件不存在' }
  }
})

// 生成唯一的 ID（示例）
function generateUniqueId() {
  return Math.random().toString(36).substr(2, 3)
  // return parseInt(Date.now() + Math.random() * 1000);
  // return Math.floor(Math.random() * 90 + 10); // 生成10到99之间的随机整数
}

// 新增表格数据
router_api.post('/newData', async (ctx) => {
  return new Promise((resolve, reject) => {
    // ctx.status = 400; // Bad Request\
    const { username, name, password, phone } = ctx.request.body
    // resolve(ctx.body = rbody.fail("Missing required properties"))
    // 在这里添加逻辑将新增数据保存到表格数据中
    const newId = generateUniqueId()
    const status = 1
    const newData = {
      id: newId, // 生成唯一的 ID，你可以使用任何合适的方法
      username: username,
      name: name, // 假设用户名是 name
      phone: phone,
      password: password,
      status: status // 假设默认状态为启用
    }
    Table.push(newData)
    setTimeout(() => {
      resolve((ctx.body = rbody.succ(Table)))
    }, 500)
  })
})
// const mergedRecords = Table.records.concat(userTable.records);

// 删除表格
router_api.delete('/deleteList/:id', async (ctx, next) => {
  const { id } = ctx.request.params
  const deletedIndex = Table.findIndex((user) => user.id === id)
  Table.splice(deletedIndex, 1)
  return (ctx.body = rbody.succ(Table))
})

// 停用
router_api.put('/user/:id/status', async (ctx, next) => {
  const { status } = ctx.request.body
  const { id } = ctx.request.params
  const userIndex = Table.findIndex((user) => user.id === id) // 找到要停用的数据项的索引
  console.log(status)
  if (userIndex > -1) {
    // 更新该数据项的状态值
    Table[userIndex].status = status
    // 返回更新后的Table数组
    ctx.body = rbody.succ(Table)
  }
})

// 重置密码
router_api.put('/user/:id/password', async (ctx, next) => {
  const { password } = ctx.request.body
  const { id } = ctx.request.params
  const userIndex = Table.findIndex((user) => user.id === id)
  const oldPassword = Table[userIndex]
  if (userIndex > -1) {
    // 更新该数据项的密码值
    if (oldPassword.password !== password) {
      oldPassword.password = password
      ctx.body = rbody.succ(Table)
    } else {
      ctx.body = rbody.fail('新密码不能与旧密码相同')
      ctx.status = 402
    }
  }
})

// router_api.post('/login', async (ctx, next) => {
//   const { username, password } = ctx.request.body
//   if (username === 'admin' && password === '123456') {
//     ctx.body = rbody.succ({
//       token: 'admin'
//     })
//   } else if (username === 'editor' && password === '123456') {
//     ctx.body = rbody.succ({
//       token: 'editor'
//     })
//   } else {
//     ctx.body = rbody.fail('用户名或密码错误')
//   }
// })

// 登录
router_api.post('/login', async (ctx, next) => {
  const { username, password } = ctx.request.body
  const result = {
    username: username,
    password: password,
    phone: 123456,
    role: 'admin',
    email: ''
  }

  return (ctx.body = rbody.succ({
    token: 88888,
    user: result
  }))
})

// 获取房间列表
router_api.get('/rooms', async (ctx, next) => {
  // let sid = _.parseInt(ctx.request.query?.sid)\
  const token = ctx.headers['token']
  if (!token) {
    ctx.status = 401
    ctx.body = rbody.fail()
  } else {
    let list = []
    for (let index = 0; index < 7; index++) {
      const rand = _.random(0, 2) // 生成随机数
      const element = {
        id: index + 1,
        name: `${index + 1}号指挥室`,
        used: rand != 0,
        use_num: rand
      }
      list.push(element)
    }
    ctx.body = rbody.succ(list)
  }
})
