# 第二阶段：把构建产物部署到 GitHub Pages

本地已配置 CI/CD，但尚未推送、开启 Pages 或验证线上发布。第一版 CI 已在 GitHub 成功运行。

## 这次改了什么

- `.github/workflows/ci.yml`：保留 `check-and-build`，增加 `deploy`。前者运行检查和构建，后者发布网站。
- `vite.config.ts`：增加 `base: '/i18n-practice/'`，匹配仓库对应的网站子路径，避免上线后 JS、CSS 路径错误。本地开发和 preview 也使用这个子路径。
- 保留 `frontend-dist` 普通产物供下载。main 上额外使用 `upload-pages-artifact` 生成名为 `github-pages` 的专用发布产物，`deploy-pages` 直接使用它，不重新构建。

## 对着配置理解

`needs: check-and-build` 表示检查构建成功后才允许部署；不同 job 不能仅靠书写顺序保证先后。

`if: github.ref == 'refs/heads/main' && github.event_name != 'pull_request'` 限制只有 main 的非 PR 运行能发布。这里的 `&&` 表示两个条件都要满足。

| 事件 | 检查与构建 | 部署 |
| --- | --- | --- |
| push 到 main | 执行 | 构建成功后执行 |
| PR 目标为 main | 执行 | 跳过 |
| 手动运行 main | 执行 | 构建成功后执行 |
| 手动运行其他分支 | 执行 | 跳过 |
| 普通功能分支 push，没有 PR | 不触发 | 不触发 |

`permissions` 中的 `pages: write` 允许发布 Pages；`id-token: write` 允许取得供 GitHub 验证部署身份的令牌。只授予 deploy job，不需要自己创建 PAT。

`environment: github-pages` 将部署关联到 GitHub 的部署环境；`url` 使用部署步骤返回的实际网址。可以在仓库设置中进一步限制这个环境只允许 main 部署。

同一 main 的流程不会因为新提交中途取消，以免打断发布；PR 的旧运行仍可被新提交取消。GitHub 的并发队列不保证每一个中间提交都会被执行。

## 首次发布步骤

1. 打开仓库 Settings → Pages，在 Build and deployment → Source 选择 GitHub Actions。这是必要的仓库设置，单独写 YAML 不会替你开启 Pages。
2. 查看本地修改，确认后提交以下四个文件并推送 main：

   ```bash
   git add .github/workflows/ci.yml vite.config.ts docs/ci-cd-learning.md docs/pages-deployment.md
   git commit -m "ci: deploy frontend to GitHub Pages"
   git push origin main
   ```

3. 在 Actions → Frontend CI/CD 观察两个 job：Check and build 成功后，Deploy to GitHub Pages 才启动。
4. 打开部署步骤输出的网址，预期是 `https://arnold-zhang-jlu.github.io/i18n-practice/`。验证页面、样式、语言切换、刷新后的偏好恢复，并在浏览器网络面板确认资源没有 404。

如果部署提示找不到 Pages 站点，先检查第 1 步。如果 environment 拒绝部署，检查 github-pages 的允许分支和审批规则。如果页面资源 404，检查 base 是否和真实发布地址一致。

这套配置未增加自动化测试、合并门禁或自动回滚。线上部署成功后才可以说已经跑通 CD。需要回退时，可以在确认问题提交后用 git revert 创建反向修改，再让 main 流水线检查并重新发布；不要直接强制改写主分支历史。

## 本地预览

执行 `npm run build`，再执行 `npm run preview`，访问终端提示地址下的 `/i18n-practice/`。preview 只用于本地查看构建结果，不是正式托管服务。

## 官方资料

- [Vite 部署到 GitHub Pages](https://vite.dev/guide/static-deploy.html#github-pages)
- [GitHub Pages 自定义工作流](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
