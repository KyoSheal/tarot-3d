# 🔮 Mystic Tarot 3D - Gesture Controlled Divination

An immersive 3D Tarot reading experience powered by WebGL and AI Hand Tracking.

## ✨ Features

- **3D Visualization**: Built with Three.js (React Three Fiber) for a mysterious, atmospheric card deck.
- **Gesture Control**: Use your webcam to interact with the cards physically.
  - **Fist → Open Palm**: Fans the deck out.
  - **Pointing (Index Finger)**: Selects a card from the deck.
- **Particle Effects**: Visual feedback when cards are selected.
- **Responsive State Machine**: Handles the flow of "Past, Present, Future" readings.

## 🛠️ Tech Stack

- **Framework**: React + Vite
- **3D Engine**: @react-three/fiber, @react-three/drei
- **Animation**: Framer Motion 3D
- **AI/Computer Vision**: MediaPipe Hands (via Google)

## 🚀 Getting Started

### Prerequisites
Make sure you have Node.js installed on your machine.

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/your-username/mystic-tarot-3d.git
   ```

2. Navigate to the directory:
   ```bash
   cd mystic-tarot-3d
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

4. Run the development server:
   ```bash
   npm run dev
   ```

## 🎮 How to Use

1. Allow Camera access when prompted.
2. Ensure your hand is visible to the camera.
3. To Fan the Deck: Make a Fist, then abruptly Open your hand (spread 5 fingers).
4. To Pick a Card: While the deck is fanned, use your Index Finger to point.
5. Repeat for 3 cards.

## 📝 License

MIT

---

## 如何上传到 GitHub

当你把上述文件都创建好后，打开终端，进入该文件夹：

```bash
# 1. 初始化 Git
git init

# 2. 添加所有文件
git add .

# 3. 提交
git commit -m "Initial commit: 3D Gesture Tarot MVP"

# 4. 关联你的 GitHub 仓库 (先去 GitHub 新建一个空仓库)
git remote add origin https://github.com/你的用户名/仓库名.git

# 5. 推送
git push -u origin master
```
