# Rune

一个原生 GPU 渲染的 Rust UI 框架，支持 macOS、Windows、Linux、iOS、Android 与 Web，自带渲染器、文本、布局和弹簧动效。

每个应用都可以无头运行，因此智能体可以把界面渲染成 PNG、导出元素树，并用脚本输入来驱动它。

<p align="center">
  <a href="https://raw.githubusercontent.com/anomalyco/rune/dev/demo/rune.mp4">
    <img
src="https://raw.githubusercontent.com/anomalyco/rune/dev/demo/rune-poster.png" alt="Rune 动态演示：真实应用、rune-kit 组件与 GPU 特效" width="100%">
  </a>
</p>

<p align="center">
  <img src="https://raw.githubusercontent.com/anomalyco/rune/dev/demo/opencode/session-top.png" alt="用 Rune 构建的编码智能体应用" width="100%">
</p>

<p align="center">
  <img src="https://raw.githubusercontent.com/anomalyco/rune/dev/demo/light/chat.png" alt="带光照效果的聊天界面" width="49%">
<img src="https://raw.githubusercontent.com/anomalyco/rune/dev/demo/kit/diff-split-dark.png" alt="拆分差异组件" width="49%">
</p>
<p align="center">
  <img src="https://raw.githubusercontent.com/anomalyco/rune/dev/demo/fx/liquid-metal.png" alt="液态金属效果" width="49%">
  <img src="https://raw.githubusercontent.com/anomalyco/rune/dev/demo/settings-dark.png" alt="设置窗口" width="49%">
</p>

```rust
fn view(s: &State, _: &mut Cx<State>) -> El {
    let t = tok::theme(true);
let label = text(if s.on { "Lights on" } else { "Lights off" })
        .font(type_::TITLE).color(t.text);
    let knob = el().key("knob").size(18.0, 18.0).radius(9.0).fill(t.knob)
        .absolute(if s.on { 18.0 } else { 2.0 }, 2.0);
    let switch = el().key("switch").role("switch").label("Lights").checked(s.on)
.focusable(true).size(38.0, 22.0).radius(11.0)
        .fill(if s.on { tok::accent(0, true) } else { t.control_off })
        .motion(motion::SNAPPY)
        .on_press(|s: &mut State| s.on = !s.on)
        .child(knob);
    col().w_full().h_full().center().gap(16.0).fill(t.bg).child(label).child(switch)
}
```

## 配合智能体使用

把这个仓库交给你的编码智能体。让它从 [`examples/hello`](https://github.com/anomalyco/rune/blob/dev/examples/hello)、[示例索引](https://github.com/anomalyco/rune/blob/dev/examples/README.md) 和 [`crates/rune/README.md`](https://github.com/anomalyco/rune/blob/dev/crates/rune/README.md) 开始，然后通过渲染 PNG 和检查元素树，以无头方式检查自己的工作。

> 用 Rune（github.com/anomalyco/rune）帮我做一个 \<thing\>。
> 从 examples/hello 开始，并以无头方式检查你的工作。

## 添加依赖

```toml
[dependencies]
rune = { git = "https://github.com/anomalyco/rune", rev = "<dev rev>" }
```

Rune 尚处于预发布阶段。请固定 `dev` 的某个修订版本；`dev` 永远不会被重写。Rune 不内置任何 vendored crate，下游 workspace 也不需要添加 `[patch.crates-io]`。详情见[依赖 Rune](https://github.com/anomalyco/rune/blob/dev/crates/rune/README.md#depending-on-rune)。如果要从内部镜像构建或离线构建，请参阅[从镜像构建或离线构建](https://github.com/anomalyco/rune/blob/dev/crates/rune/README.md#from-a-mirror-or-without-network)；Rune 的每一行依赖都必须使用相同的 URL 和相同的 `rev`，[`scripts/check_rune_pins.py`](https://github.com/anomalyco/rune/blob/dev/scripts/check_rune_pins.py) 会在每次升级时检查这一点。

在 Windows 上，MSVC 工具链（`x86_64-pc-windows-msvc`，rustup 的默认选项）只需要 rustup 要求的 Visual Studio C++ 生成工具。GNU 工具链（`x86_64-pc-windows-gnu`）还需要在 `PATH` 中提供 MinGW-w64 的 binutils：`windows-link` 使用 `raw-dylib` 进行导入，rustc 在 GNU 目标上会用 `dlltool` 生成这些导入库，而 rustup 的 `rust-mingw` 里的 `dlltool` 缺少它自带的 `as`，无法运行（[rust-lang/rust#140704](https://github.com/rust-lang/rust/issues/140704)）。请安装 [MSYS2](https://www.msys2.org)，运行 `pacman -S mingw-w64-ucrt-x86_64-binutils`，并把 `C:\msys64\ucrt64\bin` 加入 `PATH`（或使用 `RUSTFLAGS=-Cdlltool=C:\msys64\ucrt64\bin\dlltool.exe` 构建）。

### crates.io 上的开发构建

在上面固定 `dev` 的 git 修订版本，仍然是受支持的 Rune 使用方式。维护者会使用 `scripts/publish-crates.sh --version <ver> --rev <rev>` 暂存、验证并发布 `rune-ui` 下的 30 个 crate 的 `0.0.0-dev.N` 开发快照（包含 `[lib] name = "rune"`、18 个 `rune-ui-*` 内部 crate、5 个 vendored fork，以及 6 个公开配套 crate：`rune-ui-register` / `rune_register`、`rune-ui-highlights` / `rune_highlights`、`rune-ui-headless` / `rune_headless`、`rune-ui-mermaid` / `rune_mermaid`、`rune-ui-kit-core` / `rune_kit_core` 和 `rune-ui-kit` / `rune_kit`）；该脚本默认只做试运行，加上 `--publish --wait` 会按依赖顺序上传，而不会修改已提交的 manifest。`rune-ui` 及其配套 crate 的使用者不需要添加 `[patch.crates-io]`。

### 命令行工具（`rune`）

安装跨平台 CLI（`crates/rune-cli`），无需 Bash 或 Python 即可创建新项目、校验 Rune 的版本固定、运行带保护的热重载 / 监视并重启开发循环，以及构建已签名的桌面安装包：

```sh
cargo install --git https://github.com/anomalyco/rune --rev <dev rev> rune-cli
rune new my-app
cd my-app
rune dev
rune bundle
```

`rune new`、`rune dev`、`rune bundle`、`rune check`、`rune doctor` 以及 `rune.toml` / `[package.metadata.rune.*]` 选项见 [`crates/rune-cli/README.md`](https://github.com/anomalyco/rune/blob/dev/crates/rune-cli/README.md)。

[文档](https://github.com/anomalyco/rune/blob/dev/crates/rune/README.md) · [从 React 迁移](https://github.com/anomalyco/rune/blob/dev/REACT.md) · [从 Electron 迁移](https://github.com/anomalyco/rune/blob/dev/ELECTRON.md) · [CLI](https://github.com/anomalyco/rune/blob/dev/crates/rune-cli/README.md) · [组件](https://github.com/anomalyco/rune/blob/dev/crates/rune-kit/README.md) · [在线组件画廊](https://anoma.ly/rune/components/) · [示例](https://github.com/anomalyco/rune/tree/dev/examples) · [更新日志](https://github.com/anomalyco/rune/blob/dev/CHANGELOG.md)

## 参与贡献

我们不接受 pull request。请让你的智能体[提交 issue](https://github.com/anomalyco/rune/issues)来描述 bug 或想法，我们的智能体通常会很快处理。

如需私下报告安全漏洞，请参阅 [SECURITY.md](https://github.com/anomalyco/rune/blob/dev/SECURITY.md)。请不要公开提交 issue。

MIT，© Anomaly。Rune 内置的第三方资源见 [THIRD_PARTY_NOTICES.md](https://github.com/anomalyco/rune/blob/dev/THIRD_PARTY_NOTICES.md)。
