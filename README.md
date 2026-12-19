# ThemeDuo 越狱源

抖音主题插件 ThemeDuo 的官方 APT 源，通过 GitHub Pages 发布。

**源地址：`https://h7ang0.github.io/taozi/`**

## 添加方法

### 插件内一键添加

在 ThemeDuo 面板中点击「添加越狱源」，会打开 Sileo
的「添加源」弹窗并把源地址预填好，确认即可。

### 手动添加

1. 打开 Sileo →「软件源」→ 右上角 **+**
2. 粘贴 `https://h7ang0.github.io/taozi/`
3. 点「添加源」
4. 切到「搜索」，搜 `ThemeDuo`，按自己的越狱环境选对应版本安装

源未做 GPG 签名，Sileo 首次添加会提示一次「未签名」，选择继续即可。

## 当前安装包

源内提供 ThemeDuo 1.1-9（DEB 版本 1.1.9），包名为 `com.xiaotaozi.themeduo`。有根、无根、隐根分别使用 `iphoneos-arm`、`iphoneos-arm64`、`iphoneos-arm64e`。
插件注入抖音 `com.ss.iphone.ugc.Aweme`，依赖 iOS 15 或以上版本和 MobileSubstrate。

## 软件源

- [全能签](https://h7ang0.github.io/taozi/appstore) 提供两个 IPA、一个自签注入动态库和三种越狱安装包。
- [LCSign](https://h7ang0.github.io/taozi/source.json) 提供抖音 41.6.0 官替版与多开版，两者均已注入 ThemeDuo 1.1-9。

## 首页

`index.html` 就是越狱源页：**头像 · 名称 · 一键添加到 Sileo · 插件列表**。
「一键添加到 Sileo」是一条真实链接，指向
`sileo://source/https://h7ang0.github.io/taozi/`，
iPhone 上点一下就会打开 Sileo 并预填源地址。
插件列表直接从已发布的 `Packages` 索引生成，和 Sileo 实际能装到的包一致。

页面已做手机端适配：一屏内显示标题、按钮组与手机模型，插件面板内部自行滚动，
不需要缩放浏览器。

## 目录结构

```
index.html          首页（越狱源页：头像/名称/一键跳转/插件列表）
Packages            apt 索引
Packages.gz         索引压缩包
Release             扁平源元数据
debs/               有根、无根、隐根 deb 包
dylib/              自签注入动态库和清单
```

这是一个扁平源（flat repo），`Release` 与 `Packages` 都在仓库根目录，Sileo 添加
普通 URL 时正是按 `Suites: ./` 来取这两个文件。

## 本地校验

```sh
sha256sum debs/*.deb          # 与 Packages 中的 SHA256 对照
gzip -dc Packages.gz | diff - Packages
```

## ©小桃子 2026

## 本地发布台

`ni/release-console/index.html` 是放在本机、**不入仓库**的发布台：填 PAT → 选 .deb → 一次提交。
它直接从 .deb 里读出包名 / 版本 / 架构 / 依赖，生成 `Packages`、`Packages.gz`、`Release`
和 `changelog.json`；还能上传 `.dylib` 到 `dylib/`（同时写 `dylib/index.json` 供首页列出来）。
最后通过 Git Data API 做成一个提交，旧版本 deb 与旧动态库会被自动移除。
Bootstrap 与图标都在本地，离线也能打开。
