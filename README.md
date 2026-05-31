# 🎮 像素机甲战争 - MECHA CLASH

一款基于 HTML5 Canvas 的复古像素风机甲对战小游戏。

![游戏截图](https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=retro%20pixel%20art%20mecha%20robot%20fighting%20game%20dark%20background%20neon%20colors%20industrial%20setting&image_size=landscape_16_9)

## 📖 游戏介绍

在未来的工业废土中，两台强大的人形机甲进行着生死对决！选择你的难度，拾取武器和道具，击败AI对手！

## 🎯 游戏特色

- **三种难度模式**：简单、普通、困难，满足不同挑战需求
- **随机地形生成**：每次游戏都有不同的战场布局
- **丰富道具系统**：
  - 💚 生命恢复 - 回复30点HP
  - ⚡ 能量补给 - 回复25点能量
  - ⚔ 力量加成 - 15秒内攻击力+10
  - 🔪 军刀 - 近战伤害+3，持续20秒
  - 🔫 手枪 - 远程射击攻击，持续20秒
- **武器系统**：刀和手枪两种武器，各有特色
- **复古像素风格**：浓郁的80年代街机游戏氛围

## 🕹️ 操作说明

### 电脑端
- **A / D** - 向左 / 向右移动
- **空格键** - 跳跃
- **鼠标左键** - 攻击
- **鼠标右键** - 防御（按住）
- **ESC** - 返回难度选择

### 移动端
- **◀ ▶** - 向左 / 向右移动
- **▲** - 跳跃
- **⚔** - 攻击
- **🛡** - 防御（按住）

## 💻 技术栈

- HTML5 Canvas
- 原生 JavaScript
- CSS3

## 🚀 如何运行

1. 下载或克隆项目到本地
2. 使用浏览器打开 `index.html` 文件
3. 开始游戏！

推荐浏览器：Chrome、Firefox、Edge、Safari

## 📁 项目结构

```
mecha-clash/
├── index.html      # 游戏主页面
├── css/
│   └── style.css   # 样式文件
├── js/
│   └── main.js     # 游戏核心逻辑
└── README.md       # 项目文档
```

## 🎮 游戏预览

游戏包含以下界面：
- **主菜单** - 游戏标题和开始提示
- **难度选择** - 三种难度等级可选
- **战斗界面** - 机甲对战、道具拾取、武器使用
- **结束画面** - 显示胜利者

## 🔧 配置说明

游戏难度参数可在代码中调整：

```javascript
const DIFFICULTY = {
    EASY: { attackDamage: 8, attackCooldown: 800, aggressiveness: 0.2, defenseChance: 0.2, aiMaxHp: 60 },
    NORMAL: { attackDamage: 15, attackCooldown: 500, aggressiveness: 0.5, defenseChance: 0.4, aiMaxHp: 100 },
    HARD: { attackDamage: 22, attackCooldown: 300, aggressiveness: 0.9, defenseChance: 0.8, aiMaxHp: 150 }
};
```

## 📝 许可证

本项目仅供学习和娱乐使用。

---

**MECHA CLASH** - 让复古像素风带你重返街机时代！
