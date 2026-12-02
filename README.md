# 召唤师峡谷 · 峡谷漫游

一个可在浏览器中自由行走的 3D 召唤师峡谷。参考 [Huauauaa/qingming](https://github.com/Huauauaa/qingming) 的「可步行画卷」思路，使用 three.js 程序化生成地图、角色与建筑，不依赖任何在线资源或第三方美术资产。

## 快速启动

项目使用 ES Modules 与 import map，**必须通过 HTTP 服务打开**，直接双击 `index.html`（`file://` 协议）会被浏览器拦截。

```bash
cd /Users/harvey/projects/lol
python3 -m http.server 5180
```

然后打开 <http://127.0.0.1:5180/>。停止服务按 `Ctrl + C`。

> three.js r160 及后期处理模块已全部放在 `vendor/`，启动后无需联网。若 5180 端口被占用，更换端口即可（例如 `python3 -m http.server 8080`，同时替换地址中的端口号）。

## 页面入口

| 页面 | 地址 | 说明 |
|------|------|------|
| 峡谷漫游 | `/` | 第三人称行走主场景，含实时小地图 |
| 俯视地图 | `/?overhead=1` | 高空俯视，查看完整布局；漫游时按 `O` 切换 |
| 角色特写 | `/showcase.html?view=front` | 摄影棚布光下的召唤师模型展示 |

## 操作说明

**峡谷漫游**

| 按键 | 功能 |
|------|------|
| `W` `A` `S` `D` / 方向键 | 行走 |
| `Shift` | 疾行 |
| 鼠标拖拽 | 转动视角 |
| 滚轮 | 拉近 / 拉远 |
| `V` | 第一人称切换 |
| `O` | 俯视地图切换 |
| `H` | 隐藏 / 显示界面 |

**角色特写**

| 按键 | 功能 |
|------|------|
| 鼠标拖拽 / 滚轮 | 旋转 / 缩放 |
| `1` / `2` / `3` | 正面 / 背面 / 侧面 |
| `空格` | 切换行走动画 |

## 场景内容

- **地图布局**：蓝方基地左下、红方基地右上；三条分路、弯曲河道与跨河桥梁；左上男爵坑、右下巨龙坑。
- **建筑**：双方泉水、水晶枢纽、防御塔（石砖、符文环、火盆、飘动旗帜）、兵营。
- **野区**：红蓝 BUFF、三狼、F6、石头人、河蟹、大小龙怪物，按象限分布。
- **单位**：近战 / 远程 / 炮车三类小兵沿兵线巡逻。
- **召唤师**：兜帽、发光双眼、绣金长袍、金属护肩、腰间挂饰、破损披风与悬浮水晶法杖；带行走动画与逐顶点布料摆动。
- **画面**：程序化地表 / 路面 / 河水纹理、法线扰动水波、星空月轮、以及 `UnrealBloomPass` 辉光后期处理。

## 目录结构

```
.
├── index.html              # 峡谷漫游入口（HUD、小地图、操作指南）
├── showcase.html           # 角色特写入口
├── style.css               # 漫游页 UI 样式
├── src/
│   ├── main.js             # 渲染循环、输入、镜头与小地图联动
│   ├── world.js            # 地形、分路、河道、建筑、野怪、植被的程序化生成
│   ├── summoner.js         # 召唤师模型、材质纹理与动画
│   ├── showcase.js         # 角色特写场景与布光
│   └── hud.js              # 小地图绘制与区域标签
├── vendor/                 # 本地化的 three.js 与后期处理模块（import map 映射）
├── generated-images/       # 召唤师概念图（3D 模型的美术蓝本）
└── README.md
```

## 技术栈

- three.js r160（本地 `vendor/three.module.js`）
- ES Modules + import map，无构建步骤
- `EffectComposer` + `RenderPass` + `UnrealBloomPass` + `OutputPass` 后期管线
- `CanvasTexture` 程序化纹理、`InstancedMesh` 批量植被、顶点动画布料
- 原生 Canvas 2D 绘制小地图

## 说明与限制

- 所有几何与贴图均为程序化生成，属于风格化还原，**非官方游戏素材**，细节密度无法达到商业游戏原画 / 模型的水平。
- `generated-images/` 中的召唤师效果图用于确定美术方向；3D 模型按该图配色与轮廓重做，但仍是实时程序化几何。
- 推荐在桌面版 Chrome / Edge 中打开；需支持 WebGL 2 与 ES Modules。

## 参考

- [Huauauaa/qingming](https://github.com/Huauauaa/qingming) —— 可步行 3D 画卷的实现思路
- 召唤师峡谷官方俯视地图 —— 基地、分路、河道与大小龙坑的布局参考
