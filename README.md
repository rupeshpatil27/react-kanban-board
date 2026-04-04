# 📊 Enterprise Kanban Board

A modern, high-performance, enterprise-grade Kanban board built with React. This project replicates and extends the core functionalities of industry-leading tools like Jira and Trello, offering customizable pipelines, advanced drag-and-drop, and comprehensive deal tracking.

## ✨ Features

- **Advanced Drag & Drop:** Powered by `@dnd-kit`. Supports smooth reordering within the same column and seamless transitions between different pipeline stages.
- **Customizable Pipelines:** Create entirely new workflows, define your own stages (columns), and switch between different pipelines instantly.
- **WIP Limits (Work In Progress):** Set maximum task limits per column with dynamic visual warnings when limits are exceeded to prevent bottlenecks.
- **Comprehensive Deal Tracking:** Track task titles, descriptions, assignees, deal values ($), expected close dates, priority levels, and custom tags.
- **Smart Filtering & Sorting:** Filter the board by high priority or assigned tasks. Sort deals by expected close date or highest deal value.
- **Financial Summaries:** Automatically calculates and displays the total deal value for every stage in your pipeline.
- **High Performance:** Memoized components and optimized state updates ensure buttery-smooth drag-and-drop, even with a heavily populated board.

## 🛠️ Tech Stack

- **Framework:** React
- **State Management:** [Zustand](https://github.com/pmndrs/zustand)
- **Drag & Drop:** [@dnd-kit](https://dndkit.com/)
- **Styling:** Tailwind CSS + [shadcn/ui](https://ui.shadcn.com/)
- **Icons:** [Lucide React](https://lucide.dev/)
- **Language:** TypeScript (Strictly typed interfaces)

## 🚀 Getting Started

### Installation

1. Clone the repository:
   ```bash
   git clone [https://github.com/rupeshpatil27/react-kanban-board.git](https://github.com/rupeshpatil27/react-kanban-board.git)
   ```
2. Navigate to the project directory:

   ```bash
   cd react-kanban-board
   ```

3. Install dependencies:

   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   ```

4. Start the development server:

   ```bash
   npm run dev
   # or
   yarn dev
   ```

