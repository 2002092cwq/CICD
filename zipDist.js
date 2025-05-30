console.log("###杜哥打包小工具V1.1--archiver要单独安装--开始创建压缩包###");

const fs = require("fs");
const path = require("path");
const archiver = require("archiver");
const moment = require("moment");
const ZIP_FOLDER_NAME = "zip"; //存放zip的目录名称
const DIST_FOLDER_NAME = "dist/"; //存放dist的目录名称
const PROJECT_NAME = "AIAP"; //存放dist的目录名称

// 生成时间戳
let timeStamp = moment().format("YYYY_MM_DD_HH_mm");

// 如果当前路径下没有zip目录,则新建一个
let ZIP_PATH = path.join(__dirname, ZIP_FOLDER_NAME);
if (!fs.existsSync(ZIP_PATH)) {
  fs.mkdirSync(ZIP_PATH);
}

// 定义输出位置和文件名
let output = fs.createWriteStream(
  path.join(ZIP_PATH, `${PROJECT_NAME}_dist_zip_${timeStamp}.zip`)
);
let archive = archiver(ZIP_FOLDER_NAME);

output.on("close", function () {
  console.log(
    `###压缩文件已创建到${ZIP_PATH}，文件大小 ${archive.pointer()} 总字节###`
  );
});

archive.on("error", function (err) {
  throw err;
});

archive.pipe(output);
archive.directory(DIST_FOLDER_NAME, false);
archive.finalize();
