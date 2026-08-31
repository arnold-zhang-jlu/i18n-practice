# 用 i8n-practice 学习 CI/CD

> 当前进度：第一版 CI 已在 GitHub 成功运行。本地配置已扩展为 CI/CD，见 [Pages 部署实操](./pages-deployment.md)。下面保留第一版 CI 的学习过程；其中“尚未配置远程”“只有一个 job”等描述是第一阶段的历史状态，不代表当前配置。

## 学到什么程度

以普通前端面试和实际项目为目标：能独立搭建检查、构建、部署流程，能解释失败如何阻止后续步骤，能根据日志定位问题。第一阶段不需要 Kubernetes、Jenkins 集群或复杂 Docker 部署。

建议顺序：① 跑通当前 CI；② 故意制造一次失败再修复；③ 配置 PR 合并门禁；④ 增加有意义的自动化测试；⑤ 接入静态站点部署，完成 CD。

## 当前项目和第一条流水线

项目使用 React、TypeScript、Vite、Oxlint。现有 npm 脚本：

```text
npm run lint   → oxlint
npm run build  → tsc -b && vite build
```

流水线文件位于项目 `.github/workflows/ci.yml`。

```text
main 收到 push / 有 PR 指向 main / 手动运行
  → GitHub 分配 Ubuntu runner
  → checkout：下载本次代码
  → setup-node：准备 Node 24，恢复 npm 下载缓存
  → npm ci：根据 package-lock.json 安装依赖
  → npm run lint：检查代码
  → npm run build：检查类型，再生成 dist
  → upload-artifact：保存 dist，保留 7 天
```

第一次运行前，本地检查不等于 GitHub 云端运行成功。上传构建产物也不等于网站已经部署。

仓库目前没有配置远程地址。已有 package-lock.json 被 Git 跟踪，pnpm-lock.yaml 尚未跟踪，因此第一版使用 npm，没有删除或修改 pnpm 锁文件。以后如要改用 pnpm，应同时调整安装命令、版本设置、缓存和锁文件策略，避免混用。

## 先理解六个词

| 术语 | 在本项目中的含义 |
| --- | --- |
| Workflow | 整条流程，即 ci.yml |
| Event | 启动流程的事件，例如 push 或 pull_request |
| Job | 一组任务，这里只有 Check and build |
| Runner | 执行 job 的机器，这里是 GitHub 托管的 Ubuntu |
| Step | job 内按顺序执行的一步 |
| Action | 别人封装好的可复用步骤，通过 uses 调用 |

`uses` 调用封装好的 Action，例如 checkout；`run` 执行 shell 命令，例如 npm ci。`with` 给 Action 传参数。

同一个 job 的步骤共享工作目录，所以安装完成后后续步骤可以使用 node_modules，打包完成后可以上传 dist。不同 job 通常在不同机器上执行；将来拆成 build 和 deploy 时，用 needs 指定先后关系，用 artifact 传递产物。

默认情况下，前一步失败，后续普通步骤会跳过。这里没有 continue-on-error：lint 或类型检查失败，就不会上传产物。

## 为什么这样写

- 使用 npm ci：按锁文件安装，package.json 与锁文件不一致时失败，避免 CI 悄悄修改依赖版本。它会清理已有 node_modules。
- Node 指定为 24：固定主版本，避免直接使用浮动的 latest；补丁版本仍会更新。建议本地也使用 Node 24，当前机器原先是 Node 25。
- 使用缓存：setup-node 缓存 npm 下载的数据，不是 node_modules，因此命中缓存后仍然必须 npm ci。缓存用于加速，artifact 用于保存检查或部署需要的结果，两者目的不同。
- build 自带类型检查：Vite 打包本身不代替 TypeScript 类型检查；本项目先执行 tsc -b，再执行 vite build。
- 只给 contents: read：当前不需要写仓库或部署权限，也不需要手动创建 PAT。
- concurrency：同一个 PR 有新提交，取消旧提交仍在运行的检查，减少无用工作。
- 不添加 npm test：项目尚未配置测试，不能把不存在的测试说成已经覆盖。lint、类型检查、打包通过也不代表切换语言等业务行为正确。

## 如何实际运行

1. 在 GitHub 创建一个空仓库，或准备你已有仓库的地址。不要在远程自动初始化 README，以免与本地历史冲突。代码是否公开由你决定。
2. 在项目目录检查 diff，确认没有密钥和不应上传的文件。仅暂存这次新增文件：

   ```bash
   git add .github/workflows/ci.yml docs/ci-cd-learning.md
   git commit -m "ci: add frontend checks and build workflow"
   ```

3. 将下列占位地址替换为你的真实地址，再执行：

   ```bash
   git remote add origin <你的GitHub仓库地址>
   git push -u origin main
   ```

   如果已经有 origin，先执行 git remote -v 查看，不要重复添加或盲目覆盖。

4. 打开仓库的 Actions，找到 Frontend CI → Check and build，逐步看日志。首次推送 main 会自动触发；workflow 文件进入默认分支后也可以使用 Run workflow 手动运行。
5. 运行成功后，在该次运行摘要中下载 frontend-dist。下载的是构建文件，不是在线网站；静态资源应通过 HTTP 服务访问，不应把双击 HTML 能否运行作为验收依据。

注意：仅推送普通功能分支不会触发当前 push 规则，需要创建一个目标分支为 main 的 PR。pull_request.branches 指的是 PR 的目标分支。

## 一次有意义的失败实验

在新分支中，把 src/App.tsx 里某个已有的字符串表达式临时改成不存在的变量，例如在 JSX 中引用 `ciMissingVariable`，然后提交并创建 PR。不要合并故障版本。

观察：Lint 或 Typecheck and build 应失败，Upload build artifact 应跳过。打开第一个失败步骤的日志，定位文件和行号，修复后再次提交同一分支，观察 PR 检查恢复绿色。

CI 失败本身不一定禁止合并。要实现门禁，还需要在 GitHub 仓库 Rulesets 或分支保护中，对 main 要求 PR 和必要状态检查，选择实际运行产生的 Check and build 检查。具体可用性取决于仓库和账户配置。配置后验证失败 PR 确实无法合并。

## 第二阶段：补测试与 CD

测试优先选本项目的真实行为：语言切换后文案是否改变、localStorage 偏好是否恢复、格式化函数输出是否正确。可以使用 Vitest 和 React Testing Library；配置好后让 CI 执行不进入 watch 模式的测试命令。

CI（持续集成）在代码集成时自动检查质量并构建。持续交付让经过验证的版本随时可发布，生产发布可以人工批准；持续部署则让通过检查的版本自动上线。

这个项目适合从静态托管开始，例如 GitHub Pages。下一阶段应完成：仅 main 的合格产物可部署、PR 只检查不发布、部署权限最小化、Vite base 与站点路径匹配、线上访问验收、失败与回滚演练。在确定仓库地址和发布目标之前不填猜测的部署配置。

不要把真正的密钥放进前端 VITE_* 环境变量：这类值会进入浏览器可读取的产物。即使来源是 GitHub Secrets，打包进前端也不会继续保密。

## 面试如何讲

第一版云端成功运行后可以说：

> 我给一个 React + TypeScript + Vite 项目配置了 GitHub Actions CI。main 分支更新和指向 main 的 PR 会触发检查，在 Ubuntu 上使用 Node 24 和 npm ci 安装依赖，然后运行 Oxlint、TypeScript 检查和 Vite 构建。任何一步失败都会停止后续普通步骤；成功后保存 dist 产物。为了减少环境差异，我指定 Node 主版本并使用锁文件；为了加速重复运行，缓存 npm 下载数据。目前这是 CI，部署是下一阶段。

只有实际做过后，才增加“配置了必需检查阻止合并”“覆盖了自动化测试”“自动部署上线”等描述。

重点准备追问：npm ci 与 npm install 有何区别？缓存和产物有何区别？本地成功而 CI 失败怎么排查？CI 红灯为什么仍可能合并？前端环境变量为什么不能存密钥？部署失败如何回到上一版本？

排查时先找第一个失败步骤，再依次看 Node 版本、锁文件一致性、下载网络、环境变量和 Linux 文件名大小写。当前 package-lock.json 包含 registry.npmmirror.com 地址；如果云端安装卡住或下载失败，先检查对应下载地址，不能指望只改 registry 设置就一定覆盖锁文件中的完整 URL。

## 官方资料

- [GitHub：构建和测试 Node.js](https://docs.github.com/en/actions/tutorials/build-and-test-code/nodejs)
- [setup-node：Node 版本与缓存](https://github.com/actions/setup-node)
- [checkout：拉取仓库代码](https://github.com/actions/checkout)
- [upload-artifact：保存构建产物](https://github.com/actions/upload-artifact)
